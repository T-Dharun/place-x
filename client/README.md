# PlaceX - Student Management System

A comprehensive React frontend application for managing student data and placement records, designed to work with your existing backend API.

## 🚀 Features

### Core Functionality
- **Student Management**: Create, read, update, and delete student records
- **Excel Integration**: Import/export student data via Excel files
- **Advanced Search**: Powerful filtering and search capabilities
- **Real-time Data**: Live updates using React Query
- **Responsive Design**: Modern UI that works on all devices

### Key Components
- **Dashboard**: Overview with statistics and quick actions
- **Student Table**: Paginated table with sorting and filtering
- **Student Forms**: Comprehensive forms with validation
- **Import/Export**: Excel file handling with progress tracking
- **Advanced Search**: Complex criteria-based student search

### Technical Features
- **React 19**: Latest React features and performance
- **Vite**: Lightning-fast development and build
- **Tailwind CSS**: Utility-first styling with custom design system
- **React Query**: Server state management and caching
- **Axios**: HTTP client with interceptors
- **Form Validation**: Client-side validation with helpful error messages
- **File Upload**: Drag-and-drop Excel file uploads
- **Toast Notifications**: User feedback for all actions

## 🛠️ Tech Stack

- **Frontend Framework**: React 19
- **Build Tool**: Vite 7
- **Styling**: Tailwind CSS
- **State Management**: React Query (TanStack Query)
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **UI Components**: Custom component library
- **File Handling**: FormData API for file uploads

## 📁 Project Structure

```
client/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── ui/             # Base UI components (Button, Input, etc.)
│   │   ├── layout/         # Layout components (Header, Sidebar, etc.)
│   │   └── students/       # Student-specific components
│   ├── pages/              # Main application pages
│   ├── hooks/              # Custom React hooks
│   ├── services/           # API service layer
│   ├── utils/              # Utility functions and helpers
│   ├── config/             # Configuration files
│   └── assets/             # Static assets
├── public/                 # Public assets
└── package.json           # Dependencies and scripts
```

## 🚦 Getting Started

### Prerequisites
- Node.js 20.19+ or 22.12+
- npm or yarn
- Your backend server running on `http://localhost:5000`

### Installation

1. **Navigate to the client directory**:
   ```bash
   cd client
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser**:
   Navigate to `http://localhost:5173`

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Lint code

## 🔧 Configuration

### Environment Variables

The `.env` file is already configured:

```env
# API Configuration
VITE_API_URL=http://localhost:5000/api

# App Configuration
VITE_APP_NAME=PlaceX
VITE_APP_VERSION=1.0.0
```

### API Integration

The frontend connects to your existing backend API with these endpoints:

- `GET /api/students` - Get students with filtering
- `POST /api/students` - Create new student
- `PUT /api/students/:rollNumber` - Update student
- `DELETE /api/students/:rollNumber` - Delete student
- `GET /api/students/stats` - Get statistics
- `POST /api/students/search` - Advanced search
- `POST /api/students/upload` - Upload Excel file
- `GET /api/students/template` - Download Excel template

## 💡 Usage Guide

### Adding Students

1. **Manual Entry**:
   - Click "Add Student" button
   - Fill out the comprehensive form with student details
   - Use tabs to navigate between sections (Basic, Academic, Family, etc.)
   - Submit to save

2. **Excel Import**:
   - Go to Import & Export page
   - Download the Excel template
   - Fill in student data following the template format
   - Upload the completed file
   - Review import results

### Managing Students

- **View**: Click the eye icon to view student details
- **Edit**: Click the edit icon to modify student information
- **Delete**: Click the delete icon to remove a student
- **Search**: Use the search bar or advanced filters

### Advanced Search

- Use text search for names, roll numbers, emails
- Apply filters for course, department, gender, etc.
- Set academic performance criteria (CGPA, percentages)
- Export search results to CSV

### Excel Operations

- **Template Download**: Get the correct format for data import
- **Import**: Bulk create new students from Excel
- **Update**: Bulk update existing student records
- **Export**: Download all or filtered student data

## 🎨 UI Components

### Base Components
- **Button**: Various styles and states
- **Input**: Form inputs with validation
- **Select**: Dropdown selections
- **Modal**: Overlay dialogs
- **Alert**: Notification messages
- **LoadingSpinner**: Loading indicators

### Layout Components
- **Header**: Top navigation with search and user menu
- **Sidebar**: Main navigation menu
- **Layout**: Main app layout wrapper

### Student Components
- **StudentTable**: Paginated student listing
- **StudentForm**: Comprehensive student form

## 🔍 Key Features

### Data Validation
- Client-side validation for all form fields
- Real-time validation feedback
- Format validation for phone numbers, emails, etc.
- Academic performance range validation

### File Handling
- Drag-and-drop file upload
- File type and size validation (Excel files, max 10MB)
- Upload progress tracking
- Error handling and user feedback

### State Management
- React Query for server state management
- Automatic caching and synchronization
- Optimistic updates for better UX
- Background refetching

### Responsive Design
- Mobile-first approach
- Tablet and desktop optimized
- Touch-friendly interactions
- Accessible design patterns

## 🚀 Production Deployment

### Build for Production

```bash
npm run build
```

This creates a `dist` folder with optimized production files.

### Deployment Tips

1. **Static Hosting** (Netlify, Vercel, etc.):
   - Upload the `dist` folder
   - Configure environment variables
   - Set up redirects for SPA routing

2. **Server Deployment**:
   - Copy `dist` folder to your web server
   - Configure nginx/apache for SPA routing
   - Set up HTTPS and security headers

## 🔒 Security & Best Practices

- Input sanitization and validation
- XSS protection through React's built-in escaping
- File upload validation (type and size limits)
- Environment variable protection
- HTTPS recommended for production

## 📊 Performance Features

- Code splitting by route
- Component lazy loading
- React Query caching strategies
- Optimized bundle size
- Efficient re-rendering patterns

---

**Built for efficient student placement management with modern web technologies**+ Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
