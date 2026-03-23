#!/usr/bin/env python
"""
Quick test script for the ML model
No external dependencies needed - just loads the trained model
"""

import os
import json
import joblib

print("="*60)
print("🧪 Testing InsightDesk ML Model")
print("="*60)

# Load model files
model_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ml_model')

try:
    print("\n📦 Loading model files...")
    model = joblib.load(os.path.join(model_dir, 'insight_model.pkl'))
    vectorizer = joblib.load(os.path.join(model_dir, 'vectorizer.pkl'))
    
    with open(os.path.join(model_dir, 'solutions_map.json'), 'r') as f:
        solutions_map = json.load(f)
    
    print("✅ All files loaded successfully!")
except Exception as e:
    print(f"❌ Error loading files: {e}")
    exit(1)

# Test messages
test_messages = [
    "I cannot login to my account",
    "I was charged twice for my subscription",
    "The website keeps crashing when I click submit",
    "Everything is moving very slowly",
    "Can you add a dark mode feature?"
]

print("\n" + "="*60)
print("🧪 Testing Classifications")
print("="*60)

for msg in test_messages:
    # Vectorize
    vector = vectorizer.transform([msg])
    
    # Predict
    category = model.predict(vector)[0]
    confidence = model.predict_proba(vector).max() * 100
    solution = solutions_map.get(category, "No solution available")
    
    print(f"\n📝 Message: '{msg}'")
    print(f"   Category: {category}")
    print(f"   Confidence: {confidence:.1f}%")
    print(f"   Solution: {solution}")
    print("   " + "-"*50)

print("\n" + "="*60)
print("✅ ML Model Test Complete!")
print("="*60)
