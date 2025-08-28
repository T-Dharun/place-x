#!/bin/bash

# PlaceX Database Setup Script
echo "🚀 PlaceX Database Setup Script"
echo "================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if MySQL is installed
print_status "Checking MySQL installation..."
if ! command -v mysql &> /dev/null; then
    print_error "MySQL is not installed. Please install MySQL first."
    echo "Run: sudo apt update && sudo apt install mysql-server"
    exit 1
fi

print_success "MySQL is installed: $(mysql --version)"

# Function to test MySQL connection
test_connection() {
    local user=$1
    local password=$2
    local host=${3:-localhost}
    
    if [ -z "$password" ]; then
        mysql -u "$user" -h "$host" -e "SELECT 1;" &> /dev/null
    else
        mysql -u "$user" -p"$password" -h "$host" -e "SELECT 1;" &> /dev/null
    fi
}

# Try different authentication methods
print_status "Testing MySQL connection methods..."

# Method 1: Try with current password
print_status "Testing with current password from .env..."
if test_connection "root" "Dh@run_2**5"; then
    print_success "Connection successful with current password!"
    MYSQL_USER="root"
    MYSQL_PASSWORD="Dh@run_2**5"
else
    print_warning "Current password failed. Trying alternative methods..."
    
    # Method 2: Try without password
    print_status "Testing root without password..."
    if test_connection "root" ""; then
        print_success "Root login without password works!"
        MYSQL_USER="root"
        MYSQL_PASSWORD=""
    else
        # Method 3: Try with sudo
        print_status "Testing with sudo mysql..."
        if sudo mysql -e "SELECT 1;" &> /dev/null; then
            print_success "Sudo mysql access works! Setting up proper authentication..."
            
            # Set up root password
            print_status "Setting up root password..."
            sudo mysql -e "ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'Dh@run_2**5';"
            sudo mysql -e "FLUSH PRIVILEGES;"
            
            if test_connection "root" "Dh@run_2**5"; then
                print_success "Root password set successfully!"
                MYSQL_USER="root"
                MYSQL_PASSWORD="Dh@run_2**5"
            else
                print_error "Failed to set root password"
                exit 1
            fi
        else
            print_error "Cannot access MySQL. Please check your MySQL installation."
            echo ""
            echo "Try these commands:"
            echo "1. sudo systemctl start mysql"
            echo "2. sudo mysql_secure_installation"
            echo "3. sudo mysql"
            exit 1
        fi
    fi
fi

# Create database and user
print_status "Setting up PlaceX databases..."

# SQL commands to execute
SQL_COMMANDS="
-- Create databases
CREATE DATABASE IF NOT EXISTS placex_local CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create a dedicated user for the application
CREATE USER IF NOT EXISTS 'placex_user'@'localhost' IDENTIFIED BY 'PlaceX@2024!';

-- Grant privileges
GRANT ALL PRIVILEGES ON placex_local.* TO 'placex_user'@'localhost';
GRANT ALL PRIVILEGES ON placex_local.* TO 'root'@'localhost';

-- Flush privileges
FLUSH PRIVILEGES;

-- Show databases
SHOW DATABASES;
"

# Execute SQL commands
if [ -z "$MYSQL_PASSWORD" ]; then
    echo "$SQL_COMMANDS" | mysql -u "$MYSQL_USER"
else
    echo "$SQL_COMMANDS" | mysql -u "$MYSQL_USER" -p"$MYSQL_PASSWORD"
fi

if [ $? -eq 0 ]; then
    print_success "Database setup completed successfully!"
    echo ""
    print_status "Database Configuration:"
    echo "  • Local Database: placex_local"
    echo "  • User: placex_user"
    echo "  • Password: PlaceX@2024!"
    echo ""
    print_warning "Update your .env file with these credentials:"
    echo "LOCAL_DB_USER=placex_user"
    echo "LOCAL_DB_PASSWORD=PlaceX@2024!"
    echo ""
else
    print_error "Database setup failed!"
    exit 1
fi

# Test the new connection
print_status "Testing new database connection..."
if test_connection "placex_user" "PlaceX@2024!"; then
    print_success "New user connection successful!"
else
    print_warning "New user connection failed. You can still use root."
fi

print_success "Setup completed! You can now start your PlaceX server."
