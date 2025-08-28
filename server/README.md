# PlaceX - Student Management System

A robust and scalable student management system built with MERN stack and MySQL, designed for placement management in educational institutions.

## 🚀 Features

### Student Management
- ✅ **Complete Student Profile Management** - Store comprehensive student information including academic records, personal details, and placement status
- ✅ **Excel Import/Export** - Bulk upload and update student data via Excel files
- ✅ **Advanced Filtering** - Filter students by CGPA, arrears, course, department, academic year, and more
- ✅ **Search Functionality** - Search students by name, roll number, or email
- ✅ **Data Validation** - Robust validation using Joi with proper error handling

### Company Management
- ✅ **Company Registration** - Add companies with detailed information and requirements
- ✅ **Eligibility Criteria** - Set minimum CGPA, maximum arrears, and eligible courses
- ✅ **Company Status Management** - Active, inactive, and blacklisted company status

### Student-Company Mapping
- ✅ **Application Tracking** - Track student applications to companies
- ✅ **Interview Management** - Schedule and track interview processes
- ✅ **Selection Status** - Monitor selection progress and offer details
- ✅ **Bulk Mapping** - Map multiple students to companies via Excel upload

### System Architecture
- ✅ **Hybrid Database Strategy** - Student data in cloud, operational data locally
- ✅ **Cost-Effective Design** - Minimal cloud storage usage
- ✅ **Error Handling** - Comprehensive error handling and logging
- ✅ **Security** - Rate limiting, input validation, and secure headers
- ✅ **Scalability** - Modular design with proper separation of concerns

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Databases     │
│   (React)       │◄──►│   (Node.js)     │◄──►│                 │
│                 │    │   Express.js    │    │ Cloud: Students │
│ - Student Forms │    │                 │    │ Local: Others   │
│ - Excel Upload  │    │ - REST APIs     │    │                 │
│ - Data Tables   │    │ - File Upload   │    │ MySQL (Both)    │
│ - Filters       │    │ - Validation    │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 📋 Prerequisites

- Node.js (v16 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

## 🛠️ Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd placex/server
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file in the server directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Local MySQL Database Configuration
LOCAL_DB_HOST=localhost
LOCAL_DB_PORT=3306
LOCAL_DB_USER=root
LOCAL_DB_PASSWORD=your_password
LOCAL_DB_NAME=placex_local

# Cloud Database Configuration (for student info only)
CLOUD_DB_HOST=your_cloud_host
CLOUD_DB_PORT=3306
CLOUD_DB_USER=your_cloud_user
CLOUD_DB_PASSWORD=your_cloud_password
CLOUD_DB_NAME=placex_cloud

# JWT Secret
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
JWT_EXPIRES_IN=24h

# File Upload Configuration
MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=xlsx,xls

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 4. Database Setup

#### Local Database
```sql
-- Create local database
CREATE DATABASE placex_local CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create user (optional)
CREATE USER 'placex_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON placex_local.* TO 'placex_user'@'localhost';
FLUSH PRIVILEGES;
```

#### Cloud Database (Optional)
Set up a cloud MySQL instance (AWS RDS, Google Cloud SQL, etc.) and update the cloud database credentials in `.env`.

### 5. Start the Server
```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

The server will automatically:
- Connect to databases
- Create necessary tables
- Start on the configured port (default: 5000)

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Student Endpoints

#### Create Student
```http
POST /api/students
Content-Type: application/json

{
  "rollNumber": "CS001",
  "fullName": "John Doe",
  "firstName": "John",
  "lastName": "Doe",
  "gender": "Male",
  "dateOfBirth": "2000-01-15",
  "primaryMobile": "9876543210",
  "primaryEmail": "john@example.com",
  "academicYear": "2020-2024",
  "course": "B.Tech",
  "department": "Computer Science"
}
```

#### Get Students (with filtering)
```http
GET /api/students?page=1&limit=50&course=B.Tech&minCgpa=7.0&maxArrears=0
```

#### Upload Student Excel
```http
POST /api/students/upload
Content-Type: multipart/form-data

Form Data:
- excelFile: [Excel file]
- academicYear: "2020-2024"
- course: "B.Tech"
- department: "Computer Science"
```

#### Download Template
```http
GET /api/students/template
```

### Student Data Fields

The system supports comprehensive student information:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `rollNumber` | String | Yes | Unique student identifier |
| `fullName` | String | Yes | Student's complete name |
| `firstName` | String | Yes | First name |
| `lastName` | String | Yes | Last name |
| `gender` | Enum | Yes | Male/Female/Other |
| `dateOfBirth` | Date | Yes | YYYY-MM-DD format |
| `primaryMobile` | String | Yes | 10-digit Indian mobile |
| `primaryEmail` | String | Yes | Primary email address |
| `collegeEmail` | String | No | College-provided email |
| `tenthPercentage` | Number | No | 10th grade percentage |
| `twelfthPercentage` | Number | No | 12th grade percentage |
| `diplomaPercentage` | Number | No | Diploma percentage |
| `cgpa` | Number | No | Current CGPA (0-10) |
| `currentArrears` | Number | No | Current number of arrears |
| `historyOfArrears` | Number | No | Total historical arrears |
| `academicYear` | String | Yes | Academic year (e.g., "2020-2024") |
| `course` | String | Yes | Course name |
| `department` | String | Yes | Department name |
| ... and 25+ more fields for comprehensive tracking |

## 📁 Project Structure

```
server/
├── config/
│   └── database.js          # Database connection management
├── controllers/
│   └── StudentController.js # Student-related business logic
├── middleware/
│   ├── errorHandler.js      # Global error handling
│   ├── fileUpload.js        # File upload middleware
│   └── validation.js        # Input validation
├── models/
│   ├── CompanyModel.js      # Company data model
│   ├── StudentModel.js      # Student data model
│   └── StudentCompanyMappingModel.js
├── routes/
│   └── studentRoutes.js     # Student API routes
├── utils/
│   ├── excelProcessor.js    # Excel file processing
│   └── logger.js            # Logging utility
├── uploads/                 # Temporary file storage
├── logs/                    # Application logs
├── .env                     # Environment variables
├── package.json
└── server.js               # Main server file
```

## 🔄 Database Schema

### Students Table (Cloud Database)
Stores comprehensive student information including:
- Personal details (name, contact, address)
- Academic records (CGPA, arrears, semester GPAs)
- Educational background (10th, 12th, diploma)
- Additional info (skills, certifications, social profiles)

### Companies Table (Local Database)
```sql
- id (Primary Key)
- company_name (Unique)
- company_type (Product/Service/Startup/MNC/Government)
- industry, location, website
- HR contact details
- min_cgpa, max_arrears
- eligible_courses (JSON)
- package_details (JSON)
- status (Active/Inactive/Blacklisted)
```

### Student-Company Mappings (Local Database)
```sql
- id (Primary Key)
- student_roll_number (Foreign Key reference)
- company_id (Foreign Key)
- application_status (Applied/Shortlisted/Selected/Rejected)
- interview_details
- selection_status
- offer_details (JSON)
```

## 🚀 Deployment

### Production Environment Variables
```env
NODE_ENV=production
PORT=5000

# Use strong passwords and secure credentials
LOCAL_DB_PASSWORD=strong_password
CLOUD_DB_PASSWORD=strong_password
JWT_SECRET=very_strong_secret_key

# Production database hosts
LOCAL_DB_HOST=your_production_local_db
CLOUD_DB_HOST=your_production_cloud_db
```

### Deployment Steps
1. Set up production MySQL databases
2. Update environment variables
3. Install dependencies: `npm ci --production`
4. Start server: `npm start`

## 📊 Excel Template Format

### Student Data Template
The Excel template includes columns for:
- Full Name, First Name, Last Name
- Roll Number, Gender, Date of Birth
- Contact information (Mobile, Email)
- Academic details (10th%, 12th%, CGPA, Arrears)
- Personal information (Address, Parents' details)
- Additional data (Skills, Social profiles)

### Company Mapping Template
- Roll Number
- Company Name
- Application Status
- Notes

## 🛡️ Security Features

- **Input Validation**: Joi-based validation for all inputs
- **Rate Limiting**: Prevents API abuse
- **Error Handling**: Comprehensive error handling without information leakage
- **File Upload Security**: Type and size validation for uploads
- **Helmet.js**: Security headers
- **CORS**: Configurable cross-origin resource sharing

## 📝 Logging

The system includes comprehensive logging:
- Application logs (`logs/combined.log`)
- Error logs (`logs/error.log`)
- Database operation logs (`logs/database.log`)
- Structured JSON logging with Winston

## 🔧 Development

### Available Scripts
```bash
npm start        # Start production server
npm run dev      # Start development server with nodemon
npm test         # Run tests (when implemented)
```

### Adding New Features
1. Create model in `models/` directory
2. Add controller in `controllers/` directory
3. Define routes in `routes/` directory
4. Add validation middleware if needed
5. Update documentation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests (when test suite is available)
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 📞 Support

For support and questions:
- Create an issue in the repository
- Check logs in `logs/` directory for debugging
- Review API responses for detailed error messages

---

**Note**: This system is designed to be cost-effective by storing student data in cloud and operational data locally. Make sure to configure both databases properly for full functionality.
