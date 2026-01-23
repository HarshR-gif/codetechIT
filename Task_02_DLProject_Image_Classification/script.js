// Model and classes configuration
let model = null;
const CLASSES = ["airplane", "automobile", "bird", "cat", "deer", "dog", "frog", "horse", "ship", "truck"];

// Choose your approach:
// Option 1: TensorFlow.js (client-side) - requires model conversion
const USE_TENSORFLOW_JS = false; // Set to true if using TensorFlow.js
const MODEL_PATH = './model/model.json'; // Path to your converted TensorFlow.js model

// Option 2: Python Backend (recommended - easier setup)
const API_URL = 'http://localhost:5000/predict';

// DOM elements
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const imagePreview = document.getElementById('imagePreview');
const previewImage = document.getElementById('previewImage');
const removeBtn = document.getElementById('removeBtn');
const classifyBtn = document.getElementById('classifyBtn');
const testBtn = document.getElementById('testBtn');
const resultsSection = document.getElementById('resultsSection');
const loadingOverlay = document.getElementById('loadingOverlay');

// Test Image Gallery elements
const testImageModal = document.getElementById('testImageModal');
const closeModal = document.getElementById('closeModal');
const categorySelect = document.getElementById('categorySelect');
const refreshImages = document.getElementById('refreshImages');
const testImagesGrid = document.getElementById('testImagesGrid');

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    if (USE_TENSORFLOW_JS) {
        // TensorFlow.js approach
        showLoading('Loading model...');
        try {
            await loadModel();
            hideLoading();
            setupEventListeners();
        } catch (error) {
            hideLoading();
            alert('Error loading model. Please make sure the model files are in the ./model/ directory.');
            console.error('Model loading error:', error);
        }
    } else {
        // Backend approach - check if server is running
        hideLoading();
        setupEventListeners();
        checkBackendConnection();
    }
});

// Check if backend server is running
async function checkBackendConnection() {
    try {
        const response = await fetch('http://localhost:5000/health');
        if (response.ok) {
            console.log('✅ Backend server is running');
        }
    } catch (error) {
        console.warn('⚠️ Backend server not detected. Make sure backend_server.py is running on port 5000');
    }
}

// Load TensorFlow.js model
async function loadModel() {
    try {
        model = await tf.loadLayersModel(MODEL_PATH);
        console.log('Model loaded successfully');
    } catch (error) {
        console.error('Error loading model:', error);
        throw error;
    }
}

// Setup event listeners
function setupEventListeners() {
    // Upload area click
    uploadArea.addEventListener('click', () => fileInput.click());
    
    // File input change
    fileInput.addEventListener('change', (e) => handleFileSelect(e.target.files[0]));
    
    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            handleFileSelect(file);
        }
    });
    
    // Remove image
    removeBtn.addEventListener('click', () => {
        resetUI();
    });
    
    // Classify button
    classifyBtn.addEventListener('click', () => {
        classifyImage();
    });
    
    // Test button - load a test image
    testBtn.addEventListener('click', () => {
        loadTestImage();
    });
    
    // Modal close button
    closeModal.addEventListener('click', () => {
        testImageModal.style.display = 'none';
    });
    
    // Close modal on overlay click
    testImageModal.addEventListener('click', (e) => {
        if (e.target === testImageModal) {
            testImageModal.style.display = 'none';
        }
    });
    
    // Category filter change
    categorySelect.addEventListener('change', () => {
        loadTestImages();
    });
    
    // Refresh images button
    refreshImages.addEventListener('click', () => {
        loadTestImages();
    });
    
    // Load categories on startup
    loadCategories();
}

// Handle file selection
function handleFileSelect(file) {
    if (!file || !file.type.startsWith('image/')) {
        alert('Please select a valid image file');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
        previewImage.src = e.target.result;
        imagePreview.style.display = 'block';
        uploadArea.style.display = 'none';
        classifyBtn.disabled = false;
    };
    reader.readAsDataURL(file);
}

// Load test image gallery
async function loadTestImage() {
    // Show modal instead of loading random image
    testImageModal.style.display = 'flex';
    await loadTestImages();
}

// Load test images from backend
async function loadTestImages() {
    testImagesGrid.innerHTML = '<div class="test-image-loading">Loading test images...</div>';
    
    try {
        const category = categorySelect.value === 'all' ? null : parseInt(categorySelect.value);
        const baseUrl = API_URL.replace('/predict', '');
        const url = category === null 
            ? `${baseUrl}/test-images?count=20`
            : `${baseUrl}/test-images?class=${category}&count=10`;
        
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error('Failed to load test images');
        }
        
        const data = await response.json();
        displayTestImages(data.images);
        
    } catch (error) {
        console.error('Error loading test images:', error);
        testImagesGrid.innerHTML = `
            <div class="test-image-error">
                ❌ Error loading test images. Make sure the backend server is running on port 5000.
            </div>
        `;
    }
}

// Display test images in grid
function displayTestImages(images) {
    if (images.length === 0) {
        testImagesGrid.innerHTML = '<div class="test-image-loading">No images found for this category.</div>';
        return;
    }
    
    testImagesGrid.innerHTML = '';
    
    images.forEach((imgData, index) => {
        const item = document.createElement('div');
        item.className = 'test-image-item';
        item.innerHTML = `
            <img src="${imgData.image}" alt="${imgData.class_name}" loading="lazy">
            <div class="image-label">${imgData.class_name}</div>
        `;
        
        item.addEventListener('click', () => {
            selectTestImage(imgData);
        });
        
        testImagesGrid.appendChild(item);
    });
}

// Select a test image
function selectTestImage(imgData) {
    // Close modal
    testImageModal.style.display = 'none';
    
    // Set preview image
    previewImage.src = imgData.image;
    imagePreview.style.display = 'block';
    uploadArea.style.display = 'none';
    classifyBtn.disabled = false;
    
    // Clear previous results
    resultsSection.style.display = 'none';
}

// Load categories for filter
async function loadCategories() {
    try {
        const baseUrl = API_URL.replace('/predict', '');
        const response = await fetch(`${baseUrl}/test-images/categories`);
        if (!response.ok) {
            return; // Silently fail if backend not available
        }
        
        const data = await response.json();
        
        // Add category options
        data.categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.index;
            option.textContent = `${cat.name} (${cat.count} images)`;
            categorySelect.appendChild(option);
        });
        
    } catch (error) {
        console.warn('Could not load categories:', error);
    }
}

// Preprocess image for model
function preprocessImage(imageElement) {
    return tf.tidy(() => {
        // Convert image to tensor
        let tensor = tf.browser.fromPixels(imageElement);
        
        // Resize to 32x32 (CIFAR-10 input size)
        tensor = tf.image.resizeBilinear(tensor, [32, 32]);
        
        // Normalize to [0, 1] range (divide by 255)
        tensor = tensor.div(255.0);
        
        // Reshape to [1, 32, 32, 3] - batch size of 1
        tensor = tensor.expandDims(0);
        
        return tensor;
    });
}

// Classify image
async function classifyImage() {
    if (!previewImage.src) {
        alert('Please load an image first');
        return;
    }
    
    classifyBtn.disabled = true;
    const btnText = classifyBtn.querySelector('.btn-text');
    const btnLoader = classifyBtn.querySelector('.btn-loader');
    btnText.textContent = 'Classifying...';
    btnLoader.style.display = 'block';
    
    try {
        if (USE_TENSORFLOW_JS && model) {
            // TensorFlow.js approach
            const tensor = preprocessImage(previewImage);
            const predictions = await model.predict(tensor);
            const predictionArray = await predictions.data();
            tensor.dispose();
            predictions.dispose();
            const topPrediction = getTopPrediction(predictionArray);
            displayResults(predictionArray, topPrediction);
        } else {
            // Backend approach
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    image: previewImage.src
                })
            });
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Server error');
            }
            
            const data = await response.json();
            displayResults(data.predictions, data.top_prediction);
        }
    } catch (error) {
        console.error('Classification error:', error);
        if (error.message.includes('fetch') || error.message.includes('Failed to fetch')) {
            alert('Cannot connect to backend server. Please make sure backend_server.py is running on port 5000');
        } else {
            alert(`Error classifying image: ${error.message}`);
        }
    } finally {
        classifyBtn.disabled = false;
        btnText.textContent = 'Classify Image';
        btnLoader.style.display = 'none';
    }
}

// Get top prediction
function getTopPrediction(predictions) {
    let maxIndex = 0;
    let maxValue = predictions[0];
    
    for (let i = 1; i < predictions.length; i++) {
        if (predictions[i] > maxValue) {
            maxValue = predictions[i];
            maxIndex = i;
        }
    }
    
    return {
        index: maxIndex,
        class: CLASSES[maxIndex],
        confidence: maxValue
    };
}

// Display results
function displayResults(predictions, topPrediction) {
    // Show results section
    resultsSection.style.display = 'block';
    
    // Update top prediction
    document.getElementById('predictionValue').textContent = topPrediction.class.toUpperCase();
    document.getElementById('confidenceValue').textContent = `${(topPrediction.confidence * 100).toFixed(2)}%`;
    
    // Update confidence bar
    const confidenceFill = document.getElementById('confidenceFill');
    confidenceFill.style.width = `${topPrediction.confidence * 100}%`;
    
    // Create predictions list
    const predictionsList = document.getElementById('predictionsList');
    predictionsList.innerHTML = '';
    
    // Create array of predictions with indices
    const predictionsWithIndices = predictions.map((pred, index) => ({
        index,
        class: CLASSES[index],
        confidence: pred
    }));
    
    // Sort by confidence
    predictionsWithIndices.sort((a, b) => b.confidence - a.confidence);
    
    // Display all predictions
    predictionsWithIndices.forEach((pred, idx) => {
        const item = document.createElement('div');
        item.className = `prediction-item ${idx === 0 ? 'top' : ''}`;
        item.innerHTML = `
            <span class="prediction-name">${pred.class}</span>
            <span class="prediction-percentage">${(pred.confidence * 100).toFixed(2)}%</span>
        `;
        predictionsList.appendChild(item);
    });
    
    // Scroll to results
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Reset UI
function resetUI() {
    fileInput.value = '';
    previewImage.src = '';
    imagePreview.style.display = 'none';
    uploadArea.style.display = 'block';
    resultsSection.style.display = 'none';
    classifyBtn.disabled = true;
}

// Show loading overlay
function showLoading(message) {
    loadingOverlay.style.display = 'flex';
    if (message) {
        loadingOverlay.querySelector('p').textContent = message;
    }
}

// Hide loading overlay
function hideLoading() {
    loadingOverlay.style.display = 'none';
}

