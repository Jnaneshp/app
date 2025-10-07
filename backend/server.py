from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import jwt
from passlib.context import CryptContext
import bcrypt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
SECRET_KEY = "digital_shield_academy_secret_key_2024"
ALGORITHM = "HS256"

# Create the main app
app = FastAPI(title="Digital Shield Academy API")
api_router = APIRouter(prefix="/api")

# Pydantic Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    username: str
    password_hash: str
    total_points: int = 0
    level: int = 1
    badges: List[str] = []
    completed_modules: List[str] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_business_account: bool = False
    organization: Optional[str] = None

class UserCreate(BaseModel):
    email: EmailStr
    username: str
    password: str
    is_business_account: bool = False
    organization: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    username: str
    total_points: int
    level: int
    badges: List[str]
    completed_modules: List[str]
    is_business_account: bool
    organization: Optional[str]

class ModuleProgress(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    module_id: str
    module_name: str
    score: int = 0
    max_score: int = 100
    completed: bool = False
    attempts: int = 0
    last_attempt: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SimulationResult(BaseModel):
    user_id: str
    module_id: str
    action: str
    is_correct: bool
    points_earned: int
    feedback: str

class Badge(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    icon: str
    requirement: str
    points_required: int

class ThreatOfTheWeek(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    scenario_type: str
    content: Dict[str, Any]
    points: int = 50
    active_until: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Helper functions
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(hours=24)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return User(**user)

# Initialize default badges
async def init_badges():
    default_badges = [
        {
            "id": str(uuid.uuid4()),
            "name": "Phishing Detector",
            "description": "Successfully identified 10 phishing emails",
            "icon": "🎣",
            "requirement": "phishing_drill_10",
            "points_required": 100
        },
        {
            "id": str(uuid.uuid4()),
            "name": "MFA Master",
            "description": "Completed MFA setup simulation",
            "icon": "🔐",
            "requirement": "mfa_gauntlet_complete",
            "points_required": 50
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Scam Spotter",
            "description": "Identified 5 different scam types",
            "icon": "🕵️",
            "requirement": "scam_types_5",
            "points_required": 150
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Security Rookie",
            "description": "Earned your first 50 points",
            "icon": "🌟",
            "requirement": "points_50",
            "points_required": 50
        }
    ]
    
    for badge in default_badges:
        existing = await db.badges.find_one({"name": badge["name"]})
        if not existing:
            await db.badges.insert_one(badge)

# Routes
@api_router.post("/auth/register", response_model=UserResponse)
async def register(user_data: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    existing_username = await db.users.find_one({"username": user_data.username})
    if existing_username:
        raise HTTPException(status_code=400, detail="Username already taken")
    
    # Create user
    hashed_password = hash_password(user_data.password)
    user = User(
        email=user_data.email,
        username=user_data.username,
        password_hash=hashed_password,
        is_business_account=user_data.is_business_account,
        organization=user_data.organization
    )
    
    user_dict = user.model_dump()
    user_dict['created_at'] = user_dict['created_at'].isoformat()
    
    await db.users.insert_one(user_dict)
    
    return UserResponse(**user.model_dump())

@api_router.post("/auth/login")
async def login(user_data: UserLogin):
    user = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if not user or not verify_password(user_data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = create_access_token(data={"sub": user["id"]})
    user_response = UserResponse(**user)
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user_response
    }

@api_router.get("/user/profile", response_model=UserResponse)
async def get_profile(current_user: User = Depends(get_current_user)):
    return UserResponse(**current_user.model_dump())

@api_router.get("/user/dashboard")
async def get_dashboard(current_user: User = Depends(get_current_user)):
    # Get user's module progress
    progress = await db.module_progress.find(
        {"user_id": current_user.id}, {"_id": 0}
    ).to_list(None)
    
    # Calculate stats
    total_modules = 6  # Phishing, MFA, Vishing, Smishing, Pharming, BEC
    completed_count = len([p for p in progress if p.get("completed", False)])
    
    # Get recent activity
    recent_progress = sorted(progress, key=lambda x: x.get("last_attempt", ""), reverse=True)[:5]
    
    return {
        "user": UserResponse(**current_user.model_dump()),
        "stats": {
            "total_points": current_user.total_points,
            "level": current_user.level,
            "badges_earned": len(current_user.badges),
            "modules_completed": completed_count,
            "total_modules": total_modules,
            "completion_percentage": int((completed_count / total_modules) * 100)
        },
        "recent_activity": recent_progress,
        "available_badges": await db.badges.find({}, {"_id": 0}).to_list(None)
    }

@api_router.post("/simulation/result")
async def submit_simulation_result(result: SimulationResult, current_user: User = Depends(get_current_user)):
    # Update module progress
    progress = await db.module_progress.find_one({
        "user_id": current_user.id,
        "module_id": result.module_id
    })
    
    if not progress:
        # Create new progress record
        new_progress = ModuleProgress(
            user_id=current_user.id,
            module_id=result.module_id,
            module_name=result.module_id.replace("_", " ").title(),
            score=result.points_earned if result.is_correct else 0,
            attempts=1
        )
        progress_dict = new_progress.model_dump()
        progress_dict['last_attempt'] = progress_dict['last_attempt'].isoformat()
        await db.module_progress.insert_one(progress_dict)
    else:
        # Update existing progress
        new_score = progress["score"] + (result.points_earned if result.is_correct else 0)
        new_attempts = progress["attempts"] + 1
        
        await db.module_progress.update_one(
            {"user_id": current_user.id, "module_id": result.module_id},
            {
                "$set": {
                    "score": new_score,
                    "attempts": new_attempts,
                    "last_attempt": datetime.now(timezone.utc).isoformat(),
                    "completed": new_score >= 80  # 80% threshold for completion
                }
            }
        )
    
    # Update user points and level
    new_points = current_user.total_points + (result.points_earned if result.is_correct else 0)
    new_level = max(1, new_points // 100)  # Level up every 100 points
    
    await db.users.update_one(
        {"id": current_user.id},
        {"$set": {"total_points": new_points, "level": new_level}}
    )
    
    # Check for new badges
    badges_earned = await check_badges(current_user.id, new_points)
    
    return {
        "success": True,
        "points_earned": result.points_earned if result.is_correct else 0,
        "total_points": new_points,
        "level": new_level,
        "feedback": result.feedback,
        "new_badges": badges_earned
    }

async def check_badges(user_id: str, total_points: int):
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    current_badges = user.get("badges", [])
    new_badges = []
    
    # Check points-based badges
    if total_points >= 50 and "Security Rookie" not in current_badges:
        new_badges.append("Security Rookie")
    
    # Check completion-based badges
    progress_count = await db.module_progress.count_documents({
        "user_id": user_id, 
        "completed": True
    })
    
    phishing_progress = await db.module_progress.find_one({
        "user_id": user_id,
        "module_id": "phishing_drill"
    })
    if phishing_progress and phishing_progress.get("score", 0) >= 100:
        if "Phishing Detector" not in current_badges:
            new_badges.append("Phishing Detector")
    
    if new_badges:
        await db.users.update_one(
            {"id": user_id},
            {"$addToSet": {"badges": {"$each": new_badges}}}
        )
    
    return new_badges

@api_router.get("/modules")
async def get_modules():
    modules = [
        {
            "id": "phishing_drill",
            "name": "The Phishing Drill",
            "description": "Learn to identify phishing emails in a realistic inbox simulation",
            "difficulty": "Beginner",
            "estimated_time": "10 minutes",
            "points_available": 100,
            "icon": "📧"
        },
        {
            "id": "mfa_gauntlet",
            "name": "The MFA Gauntlet",
            "description": "Master multi-factor authentication setup across different platforms",
            "difficulty": "Intermediate",
            "estimated_time": "15 minutes",
            "points_available": 75,
            "icon": "🔐"
        },
        {
            "id": "vishing_scenarios",
            "name": "Vishing Defense",
            "description": "Navigate phone scam scenarios and learn safe responses",
            "difficulty": "Intermediate",
            "estimated_time": "12 minutes",
            "points_available": 80,
            "icon": "📞"
        },
        {
            "id": "smishing_detection",
            "name": "Smishing Spotter",
            "description": "Identify SMS scams and malicious text messages",
            "difficulty": "Beginner",
            "estimated_time": "8 minutes",
            "points_available": 60,
            "icon": "📱"
        },
        {
            "id": "pharming_quiz",
            "name": "Pharming Prevention",
            "description": "Spot fake websites and protect against URL manipulation",
            "difficulty": "Advanced",
            "estimated_time": "20 minutes",
            "points_available": 120,
            "icon": "🌐"
        },
        {
            "id": "bec_awareness",
            "name": "BEC & Whaling Defense",
            "description": "Recognize business email compromise and executive impersonation",
            "difficulty": "Advanced",
            "estimated_time": "18 minutes",
            "points_available": 100,
            "icon": "🎯"
        }
    ]
    return modules

@api_router.get("/threat-of-week")
async def get_threat_of_week():
    current_threat = await db.threat_of_week.find_one(
        {"active_until": {"$gte": datetime.now(timezone.utc).isoformat()}},
        {"_id": 0}
    )
    
    if not current_threat:
        # Create a sample threat if none exists
        sample_threat = ThreatOfTheWeek(
            title="Fake Tech Support Calls",
            description="Scammers impersonating Microsoft/Apple support are targeting users with fake security alerts",
            scenario_type="vishing",
            content={
                "scenario": "You receive a call claiming to be from Microsoft about suspicious activity on your computer",
                "options": [
                    {"text": "Provide remote access immediately", "correct": False, "feedback": "Never give remote access to unsolicited callers!"},
                    {"text": "Ask for their callback number and verify independently", "correct": True, "feedback": "Great! Always verify through official channels."},
                    {"text": "Give them your Windows license key", "correct": False, "feedback": "Legitimate support never asks for license keys over the phone."}
                ]
            },
            active_until=datetime.now(timezone.utc) + timedelta(days=7)
        )
        
        threat_dict = sample_threat.model_dump()
        threat_dict['created_at'] = threat_dict['created_at'].isoformat()
        threat_dict['active_until'] = threat_dict['active_until'].isoformat()
        
        await db.threat_of_week.insert_one(threat_dict)
        
        # Retrieve the inserted document without _id
        current_threat = await db.threat_of_week.find_one(
            {"id": threat_dict["id"]},
            {"_id": 0}
        )
    
    return current_threat

@api_router.get("/leaderboard")
async def get_leaderboard(limit: int = 10):
    users = await db.users.find(
        {},
        {"_id": 0, "username": 1, "total_points": 1, "level": 1, "badges": 1}
    ).sort("total_points", -1).limit(limit).to_list(None)
    
    return {"leaderboard": users}

# Initialize badges on startup
@app.on_event("startup")
async def startup_event():
    await init_badges()

# Include router
app.include_router(api_router)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()