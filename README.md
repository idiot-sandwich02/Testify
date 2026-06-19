# Testify

A simple black-themed web application for generating, editing, saving, and exporting QA test cases



## Start with Docker

Open Command Prompt in the project root:


cd C:\\Users\\Gstore\\OneDrive\\Desktop\\testify 
docker compose down --remove-orphans
docker compose up --build


Open the application:
http://localhost:3000



The backend runs in the background on:
http://localhost:8000


You only need to use the frontend URL in the browser. The frontend calls the backend API automatically



## Check backend health

Open this URL:
http://localhost:8000/api/health/


Expected result:

json
{"status":"ok"}


## Database

SQLite is used. After Docker starts, the database file is created here:


backend/db.sqlite3



You can open it with DB Browser for SQLite.



## Register and login

Create a new account from the Register page. Password must be at least 8 characters. After registration, you can log in with the same username and password



## Main features

* User registration and login
* Generate test cases from text or uploaded files
* Choose scenario count, testing type, and framework
* Edit generated scenario titles, preconditions, steps, and expected results
* Move steps up/down
* Save generated scenarios
* View, edit, delete saved test cases
* Export PDF and CSV

