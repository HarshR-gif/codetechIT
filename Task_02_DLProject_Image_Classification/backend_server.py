"""
Python backend server for image classification
This connects your trained CNN model from image.ipynb with the frontend
Run this server and the frontend will automatically use it
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import tensorflow as tf
from tensorflow.keras import datasets
import numpy as np
from PIL import Image
import io
import base64
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend

# Model path
MODEL_PATH = 'cifar10_cnn_model.h5'
model = None

CLASSES = ["airplane", "automobile", "bird", "cat", "deer", "dog", "frog", "horse", "ship", "truck"]

# Load CIFAR-10 test dataset
test_data = None
test_labels = None

def load_test_dataset():
    """Load CIFAR-10 test dataset"""
    global test_data, test_labels
    if test_data is None:
        print("Loading CIFAR-10 test dataset...")
        (_, _), (x_test, y_test) = datasets.cifar10.load_data()
        test_data = x_test
        test_labels = y_test.reshape(-1)  # Flatten to 1D
        print(f"✅ Test dataset loaded: {len(test_data)} images")
    return test_data, test_labels

# Load your trained model
def load_model():
    global model
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(
            f"Model file '{MODEL_PATH}' not found!\n"
            f"Please run the cell in image.ipynb that saves the model:\n"
            f"  cnn.save('cifar10_cnn_model.h5')"
        )
    
    print(f"Loading model from {MODEL_PATH}...")
    model = tf.keras.models.load_model(MODEL_PATH)
    print("✅ Model loaded successfully!")
    print(f"Model input shape: {model.input_shape}")
    print(f"Model output shape: {model.output_shape}")

# Load model on startup
try:
    load_model()
except Exception as e:
    print(f"❌ Error loading model: {e}")
    print("\nTo fix this:")
    print("1. Open image.ipynb")
    print("2. Run the cell that saves the model: cnn.save('cifar10_cnn_model.h5')")
    print("3. Make sure the .h5 file is in the same directory as this script")

# Preload test dataset
try:
    load_test_dataset()
except Exception as e:
    print(f"⚠️ Warning: Could not load test dataset: {e}")
    print("Test image gallery will not be available, but predictions will still work.")

def preprocess_image(image_data):
    """Preprocess image for model input"""
    # Decode base64 image
    image_bytes = base64.b64decode(image_data.split(',')[1])
    image = Image.open(io.BytesIO(image_bytes))
    
    # Convert to RGB if needed
    if image.mode != 'RGB':
        image = image.convert('RGB')
    
    # Resize to 32x32 (CIFAR-10 input size)
    image = image.resize((32, 32))
    
    # Convert to numpy array and normalize
    img_array = np.array(image).astype('float32') / 255.0
    
    # Reshape to [1, 32, 32, 3]
    img_array = np.expand_dims(img_array, axis=0)
    
    return img_array

@app.route('/predict', methods=['POST'])
def predict():
    try:
        if model is None:
            return jsonify({'error': 'Model not loaded. Please check server logs.'}), 500
        
        data = request.json
        image_data = data.get('image')
        
        if not image_data:
            return jsonify({'error': 'No image provided'}), 400
        
        # Preprocess image
        processed_image = preprocess_image(image_data)
        
        # Make prediction
        predictions = model.predict(processed_image, verbose=0)
        predictions = predictions[0].tolist()  # Convert to list
        
        # Get top prediction
        top_index = np.argmax(predictions)
        
        result = {
            'predictions': predictions,
            'top_prediction': {
                'index': int(top_index),
                'class': CLASSES[top_index],
                'confidence': float(predictions[top_index])
            }
        }
        
        return jsonify(result)
    
    except Exception as e:
        print(f"Prediction error: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'})

@app.route('/test-images', methods=['GET'])
def get_test_images():
    """Get test images from CIFAR-10 dataset, optionally filtered by class"""
    try:
        load_test_dataset()
        
        # Get query parameters
        class_index = request.args.get('class', type=int)
        num_images = request.args.get('count', default=5, type=int)
        
        # Filter by class if specified
        if class_index is not None:
            if class_index < 0 or class_index >= len(CLASSES):
                return jsonify({'error': f'Invalid class index. Must be 0-{len(CLASSES)-1}'}), 400
            
            # Get indices of images in this class
            class_indices = np.where(test_labels == class_index)[0]
            # Select random images from this class
            selected_indices = np.random.choice(class_indices, size=min(num_images, len(class_indices)), replace=False)
        else:
            # Get random images from all classes
            selected_indices = np.random.choice(len(test_data), size=min(num_images, len(test_data)), replace=False)
        
        images = []
        for idx in selected_indices:
            # Convert numpy array to PIL Image
            img_array = test_data[idx]
            img = Image.fromarray(img_array)
            
            # Convert to base64
            buffered = io.BytesIO()
            img.save(buffered, format="PNG")
            img_str = base64.b64encode(buffered.getvalue()).decode()
            
            images.append({
                'index': int(idx),
                'class_index': int(test_labels[idx]),
                'class_name': CLASSES[test_labels[idx]],
                'image': f'data:image/png;base64,{img_str}'
            })
        
        return jsonify({
            'images': images,
            'total_available': len(test_data),
            'class_filter': class_index if class_index is not None else 'all'
        })
    
    except Exception as e:
        print(f"Error getting test images: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/test-images/categories', methods=['GET'])
def get_categories():
    """Get list of all categories with sample counts"""
    try:
        load_test_dataset()
        
        categories = []
        for i, class_name in enumerate(CLASSES):
            count = np.sum(test_labels == i)
            categories.append({
                'index': i,
                'name': class_name,
                'count': int(count)
            })
        
        return jsonify({
            'categories': categories,
            'total_images': len(test_data)
        })
    
    except Exception as e:
        print(f"Error getting categories: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    if model is None:
        print("\n" + "="*60)
        print("❌ CANNOT START SERVER - Model not loaded!")
        print("="*60)
        print("\nTo fix this:")
        print("1. Open image.ipynb in Jupyter")
        print("2. Make sure the CNN model (cnn) is trained")
        print("3. Run this code in a new cell:")
        print("   cnn.save('cifar10_cnn_model.h5')")
        print("4. Make sure 'cifar10_cnn_model.h5' is in the same folder")
        print("5. Restart this server")
        print("\n" + "="*60)
        exit(1)
    
    print("\n" + "="*60)
    print("🚀 Starting Flask server...")
    print("="*60)
    print(f"✅ Model: {MODEL_PATH}")
    print(f"✅ Classes: {len(CLASSES)} categories")
    print(f"✅ Server: http://localhost:5000")
    print(f"✅ Frontend: Open index.html in your browser")
    print("="*60 + "\n")
    
    app.run(host='0.0.0.0', port=5000, debug=True)

