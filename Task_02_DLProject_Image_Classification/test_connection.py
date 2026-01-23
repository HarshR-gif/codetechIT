"""
Quick test script to verify your model is saved and can be loaded
Run this to check if everything is set up correctly
"""

import os
import tensorflow as tf
import numpy as np

MODEL_PATH = 'cifar10_cnn_model.h5'
CLASSES = ["airplane", "automobile", "bird", "cat", "deer", "dog", "frog", "horse", "ship", "truck"]

print("="*60)
print("Testing Model Connection")
print("="*60)

# Check if model file exists
if not os.path.exists(MODEL_PATH):
    print(f"❌ Model file '{MODEL_PATH}' not found!")
    print("\nTo fix this:")
    print("1. Open image.ipynb")
    print("2. Run the cell that saves the model:")
    print("   cnn.save('cifar10_cnn_model.h5')")
    exit(1)

print(f"✅ Model file found: {MODEL_PATH}")

# Try to load the model
try:
    print("\nLoading model...")
    model = tf.keras.models.load_model(MODEL_PATH)
    print("✅ Model loaded successfully!")
    
    # Check model details
    print(f"\nModel Details:")
    print(f"  Input shape: {model.input_shape}")
    print(f"  Output shape: {model.output_shape}")
    print(f"  Number of classes: {len(CLASSES)}")
    
    # Test with a dummy image
    print("\nTesting prediction with dummy image...")
    dummy_image = np.random.rand(1, 32, 32, 3).astype('float32')
    prediction = model.predict(dummy_image, verbose=0)
    predicted_class = np.argmax(prediction[0])
    
    print(f"✅ Prediction test successful!")
    print(f"  Predicted class: {CLASSES[predicted_class]}")
    print(f"  Confidence: {prediction[0][predicted_class]*100:.2f}%")
    
    print("\n" + "="*60)
    print("✅ Everything is set up correctly!")
    print("="*60)
    print("\nNext steps:")
    print("1. Install backend dependencies: pip install flask flask-cors pillow")
    print("2. Start the server: python backend_server.py")
    print("3. Open index.html in your browser")
    print("="*60)
    
except Exception as e:
    print(f"\n❌ Error loading model: {e}")
    print("\nPossible issues:")
    print("- Model file might be corrupted")
    print("- TensorFlow version mismatch")
    print("- Try saving the model again from the notebook")
    exit(1)

