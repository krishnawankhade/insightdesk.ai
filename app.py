import os
import json
import joblib
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from google import genai
from google.genai import types
from datetime import datetime

app = Flask(__name__)
CORS(app)

# Load environment variables
load_dotenv()

# Load ML Model
print("🤖 Loading ML Model...")
custom_model = None
vectorizer = None
solutions_map = None

try:
    model_dir = os.path.join(os.path.dirname(__file__), '..', 'ml_model')
    model_path = os.path.join(model_dir, 'insight_model.pkl')
    vectorizer_path = os.path.join(model_dir, 'vectorizer.pkl')
    solutions_path = os.path.join(model_dir, 'solutions_map.json')
    
    custom_model = joblib.load(model_path)
    vectorizer = joblib.load(vectorizer_path)
    
    with open(solutions_path, 'r') as f:
        solutions_map = json.load(f)
    
    print("✅ ML Model, Vectorizer, and Solutions loaded successfully!")
except Exception as e:
    print(f"❌ Error loading ML model: {e}")

# Configure Gemini API
print("🔗 Configuring Gemini API...")
gemini_client = None
try:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY environment variable not set")
    gemini_client = genai.Client(api_key=api_key)
    print("✅ Gemini API configured successfully.")
except Exception as e:
    print(f"⚠️ Warning: Gemini API not configured: {e}")

# ==================== API ENDPOINTS ====================

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'ml_model': 'loaded' if custom_model else 'not_loaded',
        'gemini_api': 'configured' if gemini_client else 'not_configured',
        'timestamp': datetime.now().isoformat()
    })

@app.route('/api/classify-ticket', methods=['POST'])
def classify_ticket():
    """
    Classify a support ticket using ML model
    Input: {"message": "user problem description"}
    Output: {"category": "...", "confidence": "...", "solution": "..."}
    """
    try:
        if not custom_model or not vectorizer:
            return jsonify({'error': 'ML model not available'}), 500
        
        data = request.get_json()
        message = data.get('message', '').strip()
        
        if not message:
            return jsonify({'error': 'No message provided'}), 400
        
        # Vectorize and predict
        vector = vectorizer.transform([message])
        predicted_category = custom_model.predict(vector)[0]
        confidence = float(custom_model.predict_proba(vector).max()) * 100
        
        # Get solution from mapping
        solution = solutions_map.get(predicted_category, "Our team will assist you shortly.")
        
        return jsonify({
            'category': predicted_category,
            'confidence': round(confidence, 1),
            'solution': solution
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/chat', methods=['POST'])
def chat_with_gemini():
    """
    Chat endpoint - sends message to Gemini and gets response
    Input: {"message": "...", "ticket_id": "...", "chat_history": [...]}
    Output: {"response": "..."}
    """
    try:
        if not gemini_client:
            return jsonify({'error': 'Gemini API not configured'}), 500
        
        data = request.get_json()
        user_message = data.get('message', '').strip()
        ticket_id = data.get('ticket_id', 'unknown')
        chat_history = data.get('chat_history', [])
        
        if not user_message:
            return jsonify({'error': 'No message provided'}), 400
        
        # Build conversation history for Gemini
        conversation = []
        for msg in chat_history:
            if msg['role'] == 'user':
                conversation.append(f"User: {msg['content']}")
            else:
                conversation.append(f"AI: {msg['content']}")
        
        conversation.append(f"User: {user_message}")
        
        system_prompt = """You are an expert, empathetic customer support AI. 
Your role is to:
1. Understand customer issues thoroughly
2. Provide clear, actionable solutions
3. Be friendly and professional
4. Offer to escalate if needed
5. Follow up with relevant questions

Keep responses concise but helpful."""
        
        # Call Gemini API
        full_conversation = "\n".join(conversation)
        response = gemini_client.models.generate_content(
            model='gemini-2.0-flash',
            contents=f"{system_prompt}\n\nConversation:\n{full_conversation}",
            config=types.GenerateContentConfig(
                max_output_tokens=500,
                temperature=0.7,
            )
        )
        
        ai_message = response.text
        
        return jsonify({
            'response': ai_message,
            'timestamp': datetime.now().isoformat()
        })
    
    except Exception as e:
        print(f"Error in chat endpoint: {e}")
        return jsonify({'error': f'Chat error: {str(e)}'}), 500

@app.route('/api/escalate', methods=['POST'])
def escalate_ticket():
    """
    Escalate ticket to human support
    Input: {"ticket_id": "...", "reason": "..."}
    Output: {"status": "escalated", "support_agent": "..."}
    """
    try:
        data = request.get_json()
        ticket_id = data.get('ticket_id', 'unknown')
        reason = data.get('reason', 'User requested escalation')
        
        # In production, this would notify support team and create a task
        return jsonify({
            'status': 'escalated',
            'ticket_id': ticket_id,
            'message': f'Your ticket has been escalated to our support team. Reason: {reason}',
            'support_agent': 'Sarah Mitchell',
            'expected_response_time': '15 minutes'
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/submit-ticket', methods=['POST'])
def submit_ticket():
    """
    Complete ticket submission endpoint (for Django integration)
    Input: {"name": "...", "email": "...", "message": "..."}
    Output: {"ticket_id": "...", "category": "...", "solution": "..."}
    """
    try:
        data = request.get_json()
        name = data.get('name', '').strip()
        email = data.get('email', '').strip()
        message = data.get('message', '').strip()
        
        if not all([name, email, message]):
            return jsonify({'error': 'Missing required fields'}), 400
        
        # Classify the ticket
        vector = vectorizer.transform([message])
        predicted_category = custom_model.predict(vector)[0]
        confidence = float(custom_model.predict_proba(vector).max()) * 100
        solution = solutions_map.get(predicted_category, "Our team will assist you shortly.")
        
        # Generate ticket ID
        ticket_id = f"TKT-{int(datetime.now().timestamp() * 1000) % 100000}"
        
        return jsonify({
            'ticket_id': ticket_id,
            'name': name,
            'email': email,
            'category': predicted_category,
            'confidence': round(confidence, 1),
            'solution': solution,
            'timestamp': datetime.now().isoformat()
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Old endpoint for backward compatibility
@app.route('/predict', methods=['POST'])
def predict():
    if not custom_model or not vectorizer or not solutions_map:
        return jsonify({'response': 'Error: Custom model is not loaded.'}), 500
    
    message = request.json.get('message', '')
    if not message:
        return jsonify({'response': 'Error: No message provided.'}), 400
        
    vector = vectorizer.transform([message])
    predicted_category = custom_model.predict(vector)[0]
    ai_response = solutions_map.get(predicted_category, "Thank you for your query. A support agent will get back to you shortly.")
    return jsonify({'response': ai_response})

# ==================== ERROR HANDLERS ====================

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def server_error(error):
    return jsonify({'error': 'Server error'}), 500

# ==================== RUN SERVER ====================

if __name__ == '__main__':
    print("\n" + "="*50)
    print("🚀 InsightDesk Flask Server Starting...")
    print("="*50)
    print("📍 Available Endpoints:")
    print("  GET  /health")
    print("  POST /api/classify-ticket")
    print("  POST /api/chat")
    print("  POST /api/escalate")
    print("  POST /api/submit-ticket")
    print("="*50 + "\n")
    
    app.run(debug=True, port=5000)