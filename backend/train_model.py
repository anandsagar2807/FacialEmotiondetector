"""
CNN Model Training for Facial Expression Recognition
Uses FER2013 dataset to train a model for emotion detection
"""

import numpy as np
import pandas as pd
import os
import tensorflow as tf
from tensorflow.keras import layers, models
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.callbacks import ModelCheckpoint, EarlyStopping, ReduceLROnPlateau
from sklearn.model_selection import train_test_split
import cv2

# Emotion labels
EMOTIONS = ['Angry', 'Disgust', 'Fear', 'Happy', 'Sad', 'Surprise', 'Neutral']

def create_cnn_model(input_shape=(48, 48, 1), num_classes=7):
    """
    Create CNN model for facial expression recognition
    """
    model = models.Sequential([
        # Block 1
        layers.Conv2D(64, (3, 3), padding='same', input_shape=input_shape),
        layers.BatchNormalization(),
        layers.Activation('relu'),
        layers.Conv2D(64, (3, 3), padding='same'),
        layers.BatchNormalization(),
        layers.Activation('relu'),
        layers.MaxPooling2D((2, 2)),
        layers.Dropout(0.25),
        
        # Block 2
        layers.Conv2D(128, (3, 3), padding='same'),
        layers.BatchNormalization(),
        layers.Activation('relu'),
        layers.Conv2D(128, (3, 3), padding='same'),
        layers.BatchNormalization(),
        layers.Activation('relu'),
        layers.MaxPooling2D((2, 2)),
        layers.Dropout(0.25),
        
        # Block 3
        layers.Conv2D(256, (3, 3), padding='same'),
        layers.BatchNormalization(),
        layers.Activation('relu'),
        layers.Conv2D(256, (3, 3), padding='same'),
        layers.BatchNormalization(),
        layers.Activation('relu'),
        layers.MaxPooling2D((2, 2)),
        layers.Dropout(0.25),
        
        # Block 4
        layers.Conv2D(512, (3, 3), padding='same'),
        layers.BatchNormalization(),
        layers.Activation('relu'),
        layers.Conv2D(512, (3, 3), padding='same'),
        layers.BatchNormalization(),
        layers.Activation('relu'),
        layers.MaxPooling2D((2, 2)),
        layers.Dropout(0.25),
        
        # Flatten and Dense layers
        layers.Flatten(),
        layers.Dense(512),
        layers.BatchNormalization(),
        layers.Activation('relu'),
        layers.Dropout(0.5),
        layers.Dense(256),
        layers.BatchNormalization(),
        layers.Activation('relu'),
        layers.Dropout(0.5),
        layers.Dense(num_classes, activation='softmax')
    ])
    
    return model


def load_fer2013_csv(csv_path):
    """
    Load FER2013 dataset from CSV file
    Expected format: emotion,pixels,Usage
    """
    print("Loading FER2013 dataset...")
    data = pd.read_csv(csv_path)
    
    # Extract pixels and emotions
    pixels = data['pixels'].tolist()
    emotions = data['emotion'].tolist()
    
    # Convert pixels to images
    images = []
    for pixel_sequence in pixels:
        face = [int(pixel) for pixel in pixel_sequence.split(' ')]
        face = np.array(face).reshape(48, 48)
        images.append(face)
    
    X = np.array(images)
    y = np.array(emotions)
    
    # Normalize pixel values
    X = X / 255.0
    
    # Reshape for CNN input
    X = X.reshape(X.shape[0], 48, 48, 1)
    
    print(f"Dataset loaded: {X.shape[0]} samples")
    return X, y


def load_fer2013_from_directory(data_dir):
    """
    Load FER2013 dataset from directory structure
    Expected structure:
    data_dir/
        train/
            angry/
            disgust/
            fear/
            happy/
            sad/
            surprise/
            neutral/
        test/
            angry/
            ...
    """
    print("Loading FER2013 dataset from directory...")
    
    train_datagen = ImageDataGenerator(
        rescale=1./255,
        rotation_range=10,
        width_shift_range=0.1,
        height_shift_range=0.1,
        horizontal_flip=True,
        zoom_range=0.1,
        validation_split=0.2
    )
    
    test_datagen = ImageDataGenerator(rescale=1./255)
    
    train_generator = train_datagen.flow_from_directory(
        os.path.join(data_dir, 'train'),
        target_size=(48, 48),
        color_mode='grayscale',
        batch_size=64,
        class_mode='categorical',
        subset='training'
    )
    
    validation_generator = train_datagen.flow_from_directory(
        os.path.join(data_dir, 'train'),
        target_size=(48, 48),
        color_mode='grayscale',
        batch_size=64,
        class_mode='categorical',
        subset='validation'
    )
    
    test_generator = test_datagen.flow_from_directory(
        os.path.join(data_dir, 'test'),
        target_size=(48, 48),
        color_mode='grayscale',
        batch_size=64,
        class_mode='categorical'
    )
    
    return train_generator, validation_generator, test_generator


def train_model(train_data, validation_data, epochs=50, model_save_path='backend/model/emotion_model.h5'):
    """
    Train the CNN model
    """
    # Create model
    model = create_cnn_model()
    
    # Compile model
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )
    
    # Print model summary
    model.summary()
    
    # Callbacks
    os.makedirs(os.path.dirname(model_save_path), exist_ok=True)
    
    callbacks = [
        ModelCheckpoint(
            model_save_path,
            monitor='val_accuracy',
            save_best_only=True,
            mode='max',
            verbose=1
        ),
        EarlyStopping(
            monitor='val_accuracy',
            patience=10,
            restore_best_weights=True,
            verbose=1
        ),
        ReduceLROnPlateau(
            monitor='val_loss',
            factor=0.5,
            patience=5,
            min_lr=1e-7,
            verbose=1
        )
    ]
    
    # Train model
    history = model.fit(
        train_data,
        epochs=epochs,
        validation_data=validation_data,
        callbacks=callbacks,
        verbose=1
    )
    
    return model, history


def train_from_csv(csv_path, model_save_path='backend/model/emotion_model.h5', epochs=50):
    """
    Train model from FER2013 CSV file
    """
    # Load data
    X, y = load_fer2013_csv(csv_path)
    
    # Convert labels to categorical
    y = tf.keras.utils.to_categorical(y, num_classes=7)
    
    # Split data
    X_train, X_val, y_train, y_val = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    # Create data generator for augmentation
    train_datagen = ImageDataGenerator(
        rotation_range=10,
        width_shift_range=0.1,
        height_shift_range=0.1,
        horizontal_flip=True,
        zoom_range=0.1
    )
    
    train_generator = train_datagen.flow(X_train, y_train, batch_size=64)
    
    # Train model
    model, history = train_model(
        train_generator,
        (X_val, y_val),
        epochs=epochs,
        model_save_path=model_save_path
    )
    
    return model, history


def train_from_directory(data_dir, model_save_path='backend/model/emotion_model.h5', epochs=50):
    """
    Train model from directory structure
    """
    train_gen, val_gen, test_gen = load_fer2013_from_directory(data_dir)
    
    # Train model
    model, history = train_model(
        train_gen,
        val_gen,
        epochs=epochs,
        model_save_path=model_save_path
    )
    
    # Evaluate on test set
    test_loss, test_acc = model.evaluate(test_gen)
    print(f"\nTest accuracy: {test_acc:.4f}")
    
    return model, history


def create_pretrained_model(model_save_path='backend/model/emotion_model.h5'):
    """
    Create and save a basic model structure for demonstration
    This creates a model that can be fine-tuned later
    """
    model = create_cnn_model()
    
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )
    
    os.makedirs(os.path.dirname(model_save_path), exist_ok=True)
    model.save(model_save_path)
    print(f"Model structure saved to {model_save_path}")
    
    return model


if __name__ == "__main__":
    import argparse
    
    parser = argparse.ArgumentParser(description='Train CNN model for facial expression recognition')
    parser.add_argument('--csv', type=str, help='Path to FER2013 CSV file')
    parser.add_argument('--dir', type=str, help='Path to FER2013 directory')
    parser.add_argument('--epochs', type=int, default=50, help='Number of training epochs')
    parser.add_argument('--output', type=str, default='backend/model/emotion_model.h5', help='Output model path')
    
    args = parser.parse_args()
    
    if args.csv:
        train_from_csv(args.csv, args.output, args.epochs)
    elif args.dir:
        train_from_directory(args.dir, args.output, args.epochs)
    else:
        print("Creating pretrained model structure...")
        create_pretrained_model(args.output)
        print("\nTo train the model, provide either:")
        print("  --csv path/to/fer2013.csv")
        print("  --dir path/to/fer2013/directory")