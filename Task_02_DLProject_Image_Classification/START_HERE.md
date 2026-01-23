# 🚀 START HERE - Connect Your Model to Frontend

## Quick Setup (3 Simple Steps)

### ✅ Step 1: Save Your Model

**Open `image.ipynb`** and run the **last cell** (I've already added it for you):

```python
# Save the trained CNN model for use with the frontend
cnn.save('cifar10_cnn_model.h5')
print("✅ Model saved successfully as 'cifar10_cnn_model.h5'")
```

**OR** if you've already trained the model, just run this in a new cell:
```python
cnn.save('cifar10_cnn_model.h5')
```

### ✅ Step 2: Install Dependencies

Open terminal/command prompt in this folder and run:

```bash
pip install flask flask-cors pillow tensorflow
```

### ✅ Step 3: Start Everything

**Terminal 1 - Start Backend:**
```bash
python backend_server.py
```

You should see:
```
✅ Model: cifar10_cnn_model.h5
✅ Server: http://localhost:5000
```

**Terminal 2 - Start Frontend (optional, or just open HTML file):**
```bash
python -m http.server 8000
```

Then open: `http://localhost:8000` in your browser

**OR** simply double-click `index.html` to open it directly!

---

## 🎯 Test It!

1. Click "Use Test Image" or upload an image
2. Click "Classify Image"
3. See the results! 🎉

---

## ❓ Troubleshooting

### "Model file not found"
- Make sure you ran Step 1 (saving the model from notebook)
- Check that `cifar10_cnn_model.h5` exists in this folder

### "Cannot connect to backend"
- Make sure `backend_server.py` is running (Step 3)
- Check terminal for any error messages

### Want to test the model first?
```bash
python test_connection.py
```

This will verify your model is saved correctly.

---

## 📁 What Each File Does

- **`image.ipynb`** - Your trained model (save it as .h5)
- **`backend_server.py`** - Connects model to frontend (run this)
- **`index.html`** - Frontend interface (open in browser)
- **`script.js`** - Frontend logic (already configured)
- **`test_connection.py`** - Test if model is saved correctly

---

## 🎨 That's It!

Your notebook model is now connected to the beautiful frontend! 

Upload images and get instant classifications! 🚀

