# Gemini Chat Error Troubleshooting Guide

## Error: "Failed to get chat response"

### Quick Diagnosis Steps

#### 1. Check if Flask Server is Running
```bash
# Terminal 1: Check if Flask is running
curl http://localhost:5000/health

# Expected response:
# {"status": "healthy", "ml_model": "loaded", "gemini_api": "configured"}
```

If the request fails, the Flask server is NOT running.

#### 2. Start Flask Server (if not running)
```bash
cd flask_server
pip install -r requirements.txt
python app.py
```

You should see:
```
🤖 Loading ML Model...
✅ ML Model, Vectorizer, and Solutions loaded successfully!
🔗 Configuring Gemini API...
✅ Gemini API configured successfully.
🚀 InsightDesk Flask Server Starting...
```

---

## Common Issues & Solutions

### Issue 1: "Gemini API not configured"
**Root Cause:** Invalid or missing Gemini API key

**Solution:**
1. Get a valid Gemini API key from https://ai.google.dev/
2. Set the environment variable in `flask_server/.env`:
   ```
   GEMINI_API_KEY=your_actual_api_key_here
   ```
3. Restart Flask server
4. Test: `curl http://localhost:5000/health`

### Issue 2: Flask Server Not Running
**Root Cause:** Flask process is not started

**Solution:**
```bash
cd flask_server
python app.py
```

Keep this terminal open while using the chat feature.

### Issue 3: API Response Timeout
**Symptom:** Request hangs or takes >10 seconds

**Cause:** 
- Slow network connection
- Gemini API overloaded
- Large chat history being processed

**Solution:**
- Check your internet connection
- Try again with shorter chat history
- If persistent, check Gemini API status at https://status.cloud.google.com/

### Issue 4: CORS Error (if accessing from different domain)
**Error:** "CORS policy" in browser console

**Solution:**
The Flask app already has CORS enabled in [flask_server/app.py](flask_server/app.py#L11). If still having issues:
- Make sure you're accessing from `localhost:3000` or `localhost:8000` (if Django is running on 8000)
- Or add your domain to the CORS whitelist

---

## Testing the Chat Endpoint

### Manual API Test
```bash
# Test the chat endpoint directly
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "How do I reset my password?",
    "ticket_id": "TKT-12345",
    "chat_history": []
  }'
```

**Expected response:**
```json
{
  "response": "[AI response from Gemini]",
  "timestamp": "2026-03-07T19:52:39.123456"
}
```

**If you get an error response:**
```json
{
  "error": "Chat error: [specific error message]"
}
```

The specific error message will help diagnose the issue further.

---

## Debug Mode: Detailed Error Logging

### 1. Enable Detailed Logging in Flask
Edit `flask_server/app.py` and add logging:

```python
import logging

logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

# In the chat_with_gemini function, add before the API call:
logger.debug(f"User message: {user_message}")
logger.debug(f"Chat history: {chat_history}")
logger.debug(f"Calling Gemini API...")
```

Then restart Flask and watch the terminal for detailed errors.

### 2. Check Browser Console
1. Open Chrome DevTools (F12)
2. Go to Console tab
3. Send a chat message
4. Look for error messages showing the exact response

---

## Verification Checklist

- [ ] Flask server is running (`python app.py` in flask_server folder)
- [ ] Health check returns "configured": `curl http://localhost:5000/health`
- [ ] Valid Gemini API key in `.env` or hardcoded in app.py
- [ ] Internet connection is active
- [ ] Browser has no CORS errors in console (F12)
- [ ] Chat message is not empty
- [ ] Ticket was successfully created before attempting chat
- [ ] No rate limiting: 60 requests per minute to /api/chat

---

## Additional Notes

- **Response Time:** Expect 2-5 seconds per Gemini response
- **Chat History:** Keep previous messages for better context (automatically truncated at 500 tokens)
- **Max Response Length:** Replies limited to 500 tokens to ensure quick response

For more details, see [SETUP_GUIDE.md](../SETUP_GUIDE.md#gemini-api-configuration)
