# InsightDesk AI — Complete Interview Guide

> A comprehensive reference document covering every technical and functional detail of the InsightDesk AI project for interview preparation.

---

## 1. PROJECT OVERVIEW

**InsightDesk AI** is a full-stack, AI-powered customer support ticket management system. Users submit support queries through a web form, and the system automatically classifies the issue using a locally trained Machine Learning model, generates an instant solution, and offers a real-time conversational chat powered by Google's **Gemini AI**. All tickets are stored persistently in a database and viewable through an analytics dashboard.

**One-line pitch:**
> "An intelligent support desk that uses a custom-trained ML classifier to instantly categorize and resolve user issues, with fallback conversational AI via Google Gemini, built on a Django + Flask microservice architecture."

---

## 2. TECH STACK (Full Breakdown)

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Backend Framework** | Django 4.2 | Web app, form handling, DB ORM, sessions |
| **Microservice API** | Flask | Serves ML model predictions and Gemini chat |
| **Machine Learning** | Scikit-learn (RandomForestClassifier) | Auto-classify support tickets |
| **Text Processing** | TF-IDF Vectorizer (Scikit-learn) | Convert text to ML-readable features |
| **Generative AI** | Google Gemini 2.0 Flash (`google-generativeai`) | Conversational AI chat |
| **Frontend** | React 18 (CDN), Tailwind CSS, Babel Standalone | Dynamic AI dashboard UI |
| **Database** | SQLite (development) | Store ticket data |
| **Static Files** | WhiteNoise | Serve static files in production |
| **Deployment** | Render.com / Railway | Cloud hosting |
| **Web Server** | Gunicorn | WSGI production server |
| **Cross-Origin** | Flask-CORS, django-cors-headers | Enable cross-service communication |
| **Env Management** | python-dotenv | Manage API keys securely |
| **HTTP Client** | Requests | Django → Flask internal API calls |
| **Model Persistence** | Joblib / Pickle | Save and load trained ML models |

---

## 3. SYSTEM ARCHITECTURE

```
[User Browser]
     │
     ▼
[Django App — Port 8000]
     │  (form submission via POST)
     ▼
[support/views.py — submit_ticket_view()]
     │  (HTTP POST to Flask API)
     ▼
[Flask Server — Port 5000]
     ├── /api/classify-ticket  ──► [ML Model (RandomForest + TF-IDF)]
     │                                  └── Returns: category, confidence %, solution
     ├── /api/chat             ──► [Gemini 2.0 Flash API]
     │                                  └── Returns: conversational AI response
     └── /api/escalate         ──► Returns escalation details (simulated)
     │
     ▼
[Django saves Ticket to SQLite Database]
     │
     ▼
[User sees: Ticket Submitted page with AI response]
     │
     ▼
[React Dashboard — /support/ai-dashboard/]
     │  (fetches from /support/api/stats/)
     └── Shows: ticket count, categories, weekly trend, ML accuracy
```

**Key Principle:** Django handles the user-facing web layer and database. Flask acts as an independent ML/AI microservice that Django calls internally via HTTP.

---

## 4. PROJECT FOLDER STRUCTURE

```
d:\Ai insightdesk\
│
├── ml_model/                   # Machine Learning components
│   ├── train_model.py          # Script to train the classifier
│   ├── support_data.csv        # Optional external training data
│   ├── solutions_map.json      # Category → solution text mapping
│   ├── insight_model.pkl       # Saved trained RandomForest model
│   └── vectorizer.pkl          # Saved TF-IDF vectorizer
│
├── flask_server/               # Flask microservice (AI/ML API)
│   ├── app.py                  # All API endpoints
│   ├── requirements.txt        # Flask dependencies
│   └── Procfile                # Flask cloud deployment config
│
├── django_app/                 # Main Django web application
│   ├── manage.py               # Django CLI tool
│   ├── requirements.txt        # Django dependencies
│   ├── Procfile                # Django cloud deployment config
│   ├── db.sqlite3              # SQLite database file
│   │
│   ├── insightdesk/            # Django project settings
│   │   ├── settings.py         # App config, DB, installed apps
│   │   ├── urls.py             # Root URL routing
│   │   └── wsgi.py             # WSGI entry point
│   │
│   ├── support/                # Main Django app (ticket submission)
│   │   ├── models.py           # SupportTicket database model
│   │   ├── views.py            # All view functions and JSON APIs
│   │   ├── forms.py            # Django ModelForm for ticket input
│   │   ├── urls.py             # URL patterns for support app
│   │   ├── templates/support/  # HTML templates
│   │   │   ├── submit_ticket.html
│   │   │   ├── ticket_submitted.html
│   │   │   ├── dashboard.html
│   │   │   └── react_dashboard_api.html
│   │   └── migrations/         # Database schema versions
│   │
│   ├── dashboard/              # Secondary Django app (alternative views)
│   │   ├── models.py
│   │   ├── views.py
│   │   ├── ml_loader.py        # Direct ML model loader (alternative path)
│   │   └── templates/dashboard/
│   │
│   └── static/css/             # Custom dark-themed stylesheets
│
├── InsightDeskUI.jsx           # Standalone React component prototype
├── render.yaml                 # Render.com deployment config
├── README.md
└── SETUP_GUIDE.md
```

---

## 5. DATABASE MODEL — `SupportTicket`

**File:** `django_app/support/models.py`

```python
class SupportTicket(models.Model):
    name        = CharField(max_length=100)      # User's name
    email       = EmailField()                   # User's email
    message     = TextField()                    # The support issue
    response    = TextField(blank=True, null=True) # AI-generated solution
    category    = CharField(max_length=100, null=True) # ML-predicted category
    confidence  = FloatField(null=True)          # ML confidence score (0-100)
    created_at  = DateTimeField(auto_now_add=True) # Auto-timestamp
```

**Evolution via Migrations:**
- `0001_initial.py` — Created basic ticket model
- `0002_alter_ticket_response.py` — Made response nullable
- `0003_rename_ticket_supportticket.py` — Renamed model class
- `0004_add_category_confidence.py` — Added ML fields (category + confidence)

---

## 6. MACHINE LEARNING MODEL

### How It Was Built

**File:** `ml_model/train_model.py`

**Algorithm:** `RandomForestClassifier` (100 decision trees, `random_state=42`)

**Text Vectorization:** `TfidfVectorizer` (max 100 features, English stop words removed)

**Training Data:** ~35 manually written support message examples across 5 categories.

**Categories trained:**
| Category | Example Messages |
|----------|-----------------|
| Account Access | "I cannot login", "forgot my password", "account locked" |
| Billing Issue | "charged twice", "billing problem", "payment failed" |
| Technical Bug | "website is crashing", "getting error message", "app freezing" |
| Performance | "system is very slow", "loading takes forever" |
| Feature Request | "can you add feature x", "suggestion for improvement" |

### Training Pipeline

```
Raw text message
     ↓
TF-IDF Vectorizer  →  Sparse numerical matrix (100 features)
     ↓
RandomForestClassifier (100 trees)
     ↓
Predicted Category + Confidence %
     ↓
Saved as:  insight_model.pkl  +  vectorizer.pkl
```

### TF-IDF Explained (for interviews)
TF-IDF (Term Frequency–Inverse Document Frequency) converts words into numerical vectors. Words that are frequent in a document but rare across all documents get high weight. This highlights important keywords like "crash", "billing", or "login" while ignoring common words like "the", "is", "a".

### Why RandomForest?
- Robust to overfitting with small datasets
- Handles high-dimensional sparse text vectors well
- Provides `predict_proba()` for confidence scores
- Fast inference, no GPU required

### Outputs
- `insight_model.pkl` — Serialized trained model
- `vectorizer.pkl` — Saves vocabulary and IDF weights
- `solutions_map.json` — Maps each category to a pre-written solution text

---

## 7. FLASK API SERVER

**File:** `flask_server/app.py`

The Flask server runs independently as a microservice. Django calls it via HTTP.

### Endpoints

| Method | URL | Purpose |
|--------|-----|---------|
| GET | `/health` | Health check — confirms ML and Gemini status |
| POST | `/api/classify-ticket` | ML classification of a message |
| POST | `/api/chat` | Gemini conversational AI chat |
| POST | `/api/escalate` | Escalate ticket to human agent |
| POST | `/api/submit-ticket` | Full ticket submit (classify + respond) |

### `/api/classify-ticket` — Core ML Endpoint

**Input:**
```json
{"message": "I cannot login to my account"}
```

**Process:**
1. Vectorize message with loaded `TfidfVectorizer`
2. Predict category with `RandomForestClassifier`
3. Get confidence via `predict_proba().max() * 100`
4. Look up solution from `solutions_map.json`

**Output:**
```json
{
  "category": "Account Access",
  "confidence": 92.4,
  "solution": "Clear your browser cache, disable extensions, and try resetting your password..."
}
```

### `/api/chat` — Gemini AI Chat

**Input:**
```json
{
  "message": "The solution didn't work",
  "ticket_id": "TKT-00042",
  "chat_history": [{"role": "user", "content": "..."}, {"role": "ai", "content": "..."}]
}
```

**Process:**
1. Build conversation string from history
2. Prepend system prompt (empathetic customer support AI)
3. Call `gemini-2.0-flash` model
4. Return text response

**System Prompt:**
> "You are an expert, empathetic customer support AI. Understand issues, provide clear/actionable solutions, be friendly and professional, offer escalation if needed, keep responses concise but helpful."

### `/api/escalate`

Returns simulated escalation: assigns a support agent name and expected response time (15 minutes). In production, this would trigger real notifications.

### Startup Sequence
When Flask starts:
1. Loads `insight_model.pkl` and `vectorizer.pkl` from `ml_model/` directory
2. Configures Gemini client using `GEMINI_API_KEY` from `.env` file
3. Starts serving at port 5000

---

## 8. DJANGO APPLICATION

### URL Structure

| URL | View | Description |
|-----|------|-------------|
| `/` | Redirect | Redirects to `/support/` |
| `/support/` | `submit_ticket_view` | Main ticket submission form |
| `/support/submitted/<id>/` | `ticket_submitted_view` | Ticket confirmation page |
| `/support/dashboard/` | `dashboard_view` | Simple ticket listing table |
| `/support/ai-dashboard/` | `react_dashboard_view` | React-powered analytics dashboard |
| `/support/api/stats/` | `api_stats_view` | JSON stats API for React |
| `/support/logout/` | `logout_view` | Clear session and redirect |
| `/admin/` | Django Admin | Built-in admin panel |

### Ticket Submission Flow (`submit_ticket_view`)

```
User submits form (name, email, message)
     ↓
Django validates form via TicketForm (ModelForm)
     ↓
Sends POST to Flask: http://127.0.0.1:5000/api/classify-ticket
     ↓
Receives: category, confidence, solution text
     ↓ (if Flask unavailable, falls back to /predict endpoint)
     ↓ (if both fail, uses fallback text: "Sorry, the AI service is unavailable.")
     ↓
Creates SupportTicket record in SQLite database
     ↓
Stores user name in Django session
     ↓
Redirects to /support/submitted/<ticket_id>/
```

### Session Management
- User's name is saved in Django's session on first ticket submission
- The name is displayed as "Welcome, {name}" on the form
- `/support/logout/` calls `request.session.flush()` to clear all session data

### Stats API (`api_stats_view`)
Returns structured JSON consumed by the React dashboard:
- **Total ticket count**
- **Recent 5 tickets** (ID formatted as `TKT-00001`, truncated message, category, confidence, timestamp)
- **Category breakdown** — top 5 categories with counts and percentage
- **Weekly trend** — ticket counts for past 7 days by day name
- **ML Accuracy estimate** — average confidence score across all tickets

---

## 9. REACT DASHBOARD (Frontend)

**File:** `django_app/support/templates/support/react_dashboard_api.html`

**Technology:** React 18 loaded via CDN (no build step required). Tailwind CSS via CDN. Babel Standalone for in-browser JSX compilation.

### Dashboard Features
- **Sidebar navigation** — Overview, Submit Ticket, Analytics, Settings
- **API health status indicator** — Live check against Flask `/health` endpoint
- **Problem Submission Panel** — User types issue, clicks submit
- **ML Processing animation** — Shows spinner while Flask classifies
- **Generated Ticket Card** — Displays category, confidence %, and solution
- **AI Chat Window** — Multi-turn conversation with Gemini, with timestamps and "thinking" animation
- **Escalate Button** — Calls `/api/escalate` and shows assigned agent
- **Stats Overview** — Total tickets, recent tickets table, category distribution
- **Weekly trend display** — Day-by-day ticket volume for last 7 days

### State Management (React Hooks)
- `useState` for: active nav, sidebar open/close, content view state, problem input, chat messages, AI thinking flag, generated ticket data, stats data, API status
- `useEffect` on mount: checks Flask health, loads stats from Django JSON API
- `useRef` for auto-scrolling chat window to latest message

### Content View State Machine
```
'input' → (submit) → 'processing' → (classification done) → 'ticket'
                                                                  ↓
                                                     (start chat) → 'chat'
```

---

## 10. STANDALONE REACT COMPONENT (InsightDeskUI.jsx)

**File:** `InsightDeskUI.jsx`

This is the original prototype React component that simulates ML processing without a real backend. It uses:
- `Math.random()` to fake category/confidence results
- `setTimeout(2000ms)` to simulate ML processing delay
- Mock Gemini responses using predefined strings

This was the design prototype that the actual `react_dashboard_api.html` was built from, replacing mocks with real API calls.

---

## 11. DEPLOYMENT CONFIGURATION

### Render.com (`render.yaml`)
```yaml
services:
  - type: web
    name: insightdesk-django
    env: python
    buildCommand: pip install -r requirements.txt
    startCommand: gunicorn insightdesk.wsgi
    envVars:
      - SECRET_KEY: auto-generated
      - DATABASE_URL: from insightdesk-db

databases:
  - name: insightdesk-db    # PostgreSQL on Render
```

### Railway
- Django deployed at: `insightdesk-django-production.up.railway.app`
- Listed in `ALLOWED_HOSTS` in `settings.py`

### Procfile (Django)
```
web: gunicorn insightdesk.wsgi --log-file -
```

### WhiteNoise
Used for serving static CSS/JS files in production without a separate web server like Nginx. Configured as middleware in `settings.py`.

### Production vs Development Differences
| Setting | Development | Production |
|---------|------------|------------|
| Database | SQLite | PostgreSQL (via psycopg2) |
| Static files | Django dev server | WhiteNoise |
| DEBUG | True | False |
| SECRET_KEY | Hardcoded (insecure) | Environment variable |
| Web server | Django dev server | Gunicorn |

---

## 12. KEY DEPENDENCIES

### Django App (`django_app/requirements.txt`)
- `Django>=4.2` — Web framework
- `gunicorn` — Production WSGI server
- `requests` — HTTP calls to Flask
- `psycopg2-binary` — PostgreSQL adapter
- `whitenoise` — Static file serving
- `django-environ` — Environment variable management
- `django-cors-headers` — CORS support
- `google-generativeai` — Gemini AI SDK
- `python-dotenv` — Load `.env` files

### Flask Server (`flask_server/requirements.txt`)
- `Flask` — Web microframework
- `Flask-CORS` — Enable CORS for React frontend
- `scikit-learn` — ML algorithms
- `joblib` — Model serialization
- `python-dotenv` — Load Gemini API key
- `google-generativeai==3.0.3` — Gemini API client
- `pandas` — Data manipulation
- `numpy` — Numerical operations

---

## 13. SECURITY CONSIDERATIONS

- **CSRF Protection:** Django's built-in `{% csrf_token %}` tag used in all forms
- **Session Security:** Django session middleware handles secure session tokens
- **API Key Management:** Gemini API key stored in `.env` file, loaded via `python-dotenv`, never hardcoded in source
- **CORS Control:** Flask-CORS and django-cors-headers restrict cross-origin requests
- **Input Handling:** Django ModelForm validates and sanitizes all user inputs before saving to DB
- **Fallback Handling:** If Flask is unreachable, Django gracefully falls back instead of crashing
- **Note for Production:** The `SECRET_KEY` in `settings.py` is insecure/hardcoded — should be moved to environment variable before production deployment

---

## 14. HOW TO RUN THE PROJECT

### Step 1 — Train the ML Model
```bash
cd "d:\Ai insightdesk\ml_model"
python train_model.py
# Output: insight_model.pkl, vectorizer.pkl
```

### Step 2 — Start Flask Server
```bash
cd "d:\Ai insightdesk\flask_server"
# Create .env file with: GEMINI_API_KEY=your_key_here
python app.py
# Runs at: http://127.0.0.1:5000
```

### Step 3 — Start Django Server
```bash
cd "d:\Ai insightdesk\django_app"
python manage.py migrate
python manage.py runserver
# Runs at: http://127.0.0.1:8000
```

### Step 4 — Access the App
| URL | Description |
|-----|-------------|
| `http://127.0.0.1:8000/support/` | Submit a ticket |
| `http://127.0.0.1:8000/support/dashboard/` | Simple dashboard |
| `http://127.0.0.1:8000/support/ai-dashboard/` | React AI dashboard |
| `http://127.0.0.1:8000/admin/` | Django admin panel |
| `http://127.0.0.1:5000/health` | Flask API health check |

---

## 15. DATA FLOW — COMPLETE END TO END

```
1. User opens http://127.0.0.1:8000/support/
2. Django renders submit_ticket.html with TicketForm
3. User fills: Name="John", Email="john@example.com", Message="I can't login"
4. User clicks Submit (HTTP POST with CSRF token)
5. Django's submit_ticket_view receives POST data
6. TicketForm validates data
7. Django sends HTTP POST to Flask:
   POST http://127.0.0.1:5000/api/classify-ticket
   Body: {"message": "I can't login"}
8. Flask vectorizes text: TF-IDF → [0.0, 0.32, 0.0, 0.71, ...]
9. RandomForest predicts: "Account Access" with 92.4% confidence
10. Flask returns JSON:
    {"category": "Account Access", "confidence": 92.4,
     "solution": "Clear your browser cache, disable extensions..."}
11. Django creates SupportTicket record in SQLite:
    name="John", email="john@example.com", message="I can't login",
    response="Clear your browser cache...", category="Account Access",
    confidence=92.4, created_at=<now>
12. Django stores "John" in session
13. Django redirects to /support/submitted/1/
14. User sees confirmation page with ticket details and AI solution
15. User can visit /support/ai-dashboard/ for analytics
16. React dashboard fetches /support/api/stats/ from Django
17. Dashboard shows total tickets, category breakdown, weekly trend
18. If user clicks "Chat with AI" — React sends message to Flask /api/chat
19. Flask builds conversation history and sends to Gemini 2.0 Flash
20. Gemini returns contextual response
21. Chat UI displays response with timestamps
```

---

## 16. COMMON INTERVIEW QUESTIONS & ANSWERS

**Q: Why use two separate servers (Django + Flask)?**
> Separation of concerns. Django is a heavy full-featured framework great for web apps, sessions, ORM, and admin. Flask is lightweight and ideal for serving a single ML endpoint. This microservice pattern also allows independent scaling — the ML API can be scaled independently without touching the web layer.

**Q: Why RandomForest instead of a neural network or LLM for classification?**
> The dataset is small (~35 examples) and the categories are well-defined. RandomForest works excellently for small structured datasets and gives accurate results without requiring GPUs, large training data, or complex infrastructure. LLMs would be overkill for this classification task.

**Q: What is TF-IDF and why use it instead of word embeddings?**
> TF-IDF is a classic statistical method that scores word importance based on frequency. It's fast, interpretable, and works very well for keyword-heavy classification tasks like support tickets. Word embeddings (Word2Vec, BERT) are more powerful but require more data and computation. For this use case, TF-IDF + RandomForest is the right trade-off.

**Q: How is conversation history maintained in the Gemini chat?**
> The React frontend maintains the chat history as a JavaScript array of `{role, content}` objects. On each new message, the full conversation history is sent to Flask `/api/chat`. Flask builds a formatted conversation string and passes it to Gemini, giving it full context of the conversation.

**Q: How does the fallback mechanism work if Flask is down?**
> In `submit_ticket_view`, Django wraps the Flask call in a `try/except`. If Flask is unreachable, it tries the older `/predict` endpoint. If that also fails, the ticket is saved with the message "Sorry, the AI service is unavailable." — ensuring the system never crashes and always stores user data.

**Q: How is the confidence score calculated?**
> `predict_proba()` from scikit-learn returns a probability array for each class. We take `.max()` (the probability of the predicted class) and multiply by 100 to get a percentage.

**Q: How are static files handled in production?**
> WhiteNoise middleware is added to Django's middleware stack. It intercepts requests for static files and serves them directly without needing Nginx or a CDN. Combined with `collectstatic`, it compresses and hashes file names for cache efficiency.

**Q: How does Django session management work here?**
> Django uses server-side sessions stored in the database, with a session ID cookie in the browser. When a user submits a ticket, their name is stored: `request.session['user_name'] = ticket.name`. On subsequent visits, Django reads this from the session to display "Welcome, {name}". Logging out calls `request.session.flush()` which deletes the session from the database and clears the cookie.

**Q: What improvements would you make for production?**
> 1. Move to PostgreSQL permanently, 2. Add user authentication (login/register), 3. Use Celery + Redis for async ML processing, 4. Add rate limiting on ticket submission, 5. Move SECRET_KEY to environment variable, 6. Set DEBUG=False, 7. Add proper logging, 8. Add unit and integration tests, 9. Containerize with Docker, 10. Add email notifications on ticket creation.

---

## 17. FEATURES SUMMARY

| Feature | Status | Description |
|---------|--------|-------------|
| Ticket Submission Form | ✅ | Name, Email, Message with CSRF protection |
| ML Auto-Classification | ✅ | 5 categories, RandomForest, confidence score |
| Instant AI Response | ✅ | Pre-mapped solutions per category |
| Gemini Chat | ✅ | Multi-turn conversational AI support |
| Session Memory | ✅ | Remembers user name across submissions |
| Logout | ✅ | Clears session |
| Simple Dashboard | ✅ | Table view of all tickets |
| React Analytics Dashboard | ✅ | Stats, charts, weekly trends |
| API Health Check | ✅ | Real-time Flask + Gemini status |
| Ticket Escalation | ✅ | (Simulated) Assign to human agent |
| Cloud Deployment | ✅ | Render.com + Railway configs |
| Dark Theme UI | ✅ | Custom CSS, futuristic black theme |
| Django Admin | ✅ | Built-in ticket management admin |

---

## 18. WHAT MAKES THIS PROJECT STAND OUT

1. **Dual AI Architecture** — Combines a locally trained custom ML model with a cloud-based generative AI (Gemini), showing understanding of both paradigms.
2. **Microservice Design** — Django and Flask running as separate services demonstrate real-world system design thinking.
3. **Complete Full-Stack** — From database model, to backend API, to React frontend, to cloud deployment configuration — it's genuinely end-to-end.
4. **Production-Ready Patterns** — WhiteNoise, Gunicorn, environment variables, CSRF, CORS, session management.
5. **Progressive Enhancement** — The system gracefully degrades if the AI service is unavailable — a real engineering concern.
6. **Iterative Development** — The 4 database migrations tell the story of evolving requirements (adding ML fields later).
7. **React Without a Build Step** — Demonstrates understanding that React can be used without complex toolchains when appropriate.

---

*Document generated for interview preparation — InsightDesk AI Project*
