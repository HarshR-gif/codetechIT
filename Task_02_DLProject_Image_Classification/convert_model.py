"""
Script to convert the trained TensorFlow/Keras model to TensorFlow.js format
Run this script after training your model in the Jupyter notebook
"""

import tensorflow as tf
import tensorflowjs as tfjs

# Load your trained model
# Option 1: If you saved the model using model.save()
model = tf.keras.models.load_model('cifar10_cnn_model.h5')

# Option 2: If you want to save it from the notebook, add this to your notebook:
# model.save('cifar10_cnn_model.h5')

# Convert to TensorFlow.js format
# This will create a model.json file and weight files in the 'model' directory
tfjs.converters.save_keras_model(model, 'model')

print("Model converted successfully!")
print("The model files are saved in the 'model' directory")
print("Make sure to copy these files to your web project directory")

