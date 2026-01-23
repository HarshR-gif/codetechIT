# Add this code to your Jupyter notebook after training the CNN model
# This will save the model in a format that can be converted to TensorFlow.js

# Save the trained CNN model
cnn.save('cifar10_cnn_model.h5')
print("Model saved successfully as 'cifar10_cnn_model.h5'")

# Now you can run convert_model.py to convert it to TensorFlow.js format

