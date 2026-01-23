// Alternative script.js that uses a Python backend instead of TensorFlow.js
// Rename this to script.js if you prefer using the backend approach

const CLASSES = ["airplane", "automobile", "bird", "cat", "deer", "dog", "frog", "horse", "ship", "truck"];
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

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    hideLoading();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    uploadArea.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => handleFileSelect(e.target.files[0]));
    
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
    
    removeBtn.addEventListener('click', () => resetUI());
    classifyBtn.addEventListener('click', () => classifyImage());
    testBtn.addEventListener('click', () => loadTestImage());
}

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

async function loadTestImage() {
    showLoading('Loading test image...');
    try {
        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 32;
        const ctx = canvas.getContext('2d');
        const imageData = ctx.createImageData(32, 32);
        for (let i = 0; i < imageData.data.length; i += 4) {
            imageData.data[i] = Math.random() * 255;
            imageData.data[i + 1] = Math.random() * 255;
            imageData.data[i + 2] = Math.random() * 255;
            imageData.data[i + 3] = 255;
        }
        ctx.putImageData(imageData, 0, 0);
        previewImage.src = canvas.toDataURL();
        imagePreview.style.display = 'block';
        uploadArea.style.display = 'none';
        classifyBtn.disabled = false;
        hideLoading();
    } catch (error) {
        hideLoading();
        alert('Error loading test image');
        console.error(error);
    }
}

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
            throw new Error('Server error');
        }
        
        const data = await response.json();
        displayResults(data.predictions, data.top_prediction);
        
    } catch (error) {
        console.error('Classification error:', error);
        alert('Error classifying image. Make sure the backend server is running on http://localhost:5000');
    } finally {
        classifyBtn.disabled = false;
        btnText.textContent = 'Classify Image';
        btnLoader.style.display = 'none';
    }
}

function displayResults(predictions, topPrediction) {
    resultsSection.style.display = 'block';
    document.getElementById('predictionValue').textContent = topPrediction.class.toUpperCase();
    document.getElementById('confidenceValue').textContent = `${(topPrediction.confidence * 100).toFixed(2)}%`;
    
    const confidenceFill = document.getElementById('confidenceFill');
    confidenceFill.style.width = `${topPrediction.confidence * 100}%`;
    
    const predictionsList = document.getElementById('predictionsList');
    predictionsList.innerHTML = '';
    
    const predictionsWithIndices = predictions.map((pred, index) => ({
        index,
        class: CLASSES[index],
        confidence: pred
    }));
    
    predictionsWithIndices.sort((a, b) => b.confidence - a.confidence);
    
    predictionsWithIndices.forEach((pred, idx) => {
        const item = document.createElement('div');
        item.className = `prediction-item ${idx === 0 ? 'top' : ''}`;
        item.innerHTML = `
            <span class="prediction-name">${pred.class}</span>
            <span class="prediction-percentage">${(pred.confidence * 100).toFixed(2)}%</span>
        `;
        predictionsList.appendChild(item);
    });
    
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function resetUI() {
    fileInput.value = '';
    previewImage.src = '';
    imagePreview.style.display = 'none';
    uploadArea.style.display = 'block';
    resultsSection.style.display = 'none';
    classifyBtn.disabled = true;
}

function showLoading(message) {
    loadingOverlay.style.display = 'flex';
    if (message) {
        loadingOverlay.querySelector('p').textContent = message;
    }
}

function hideLoading() {
    loadingOverlay.style.display = 'none';
}

