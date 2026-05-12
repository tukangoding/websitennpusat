"""
Voice Analyzer Module
Extracts audio features using Librosa for voice comparison
"""

import numpy as np
import json
import os

# Try to import librosa, fallback to simulation if not available
try:
    import librosa
    LIBROSA_AVAILABLE = True
except ImportError:
    LIBROSA_AVAILABLE = False
    print("Warning: Librosa not installed. Using simulated analysis.")


def extract_features(audio_path):
    """
    Extract audio features from an audio file.
    Returns a feature vector for comparison.
    """
    if LIBROSA_AVAILABLE:
        return _extract_real_features(audio_path)
    else:
        return _extract_simulated_features(audio_path)


def _extract_real_features(audio_path):
    """
    Extract real audio features using Librosa.
    """
    try:
        # Load audio file
        y, sr = librosa.load(audio_path, duration=30, sr=22050)
        
        # Extract MFCCs (Mel-frequency cepstral coefficients)
        mfccs = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13)
        mfccs_mean = np.mean(mfccs, axis=1)
        
        # Extract spectral centroid (brightness)
        spectral_centroid = librosa.feature.spectral_centroid(y=y, sr=sr)
        centroid_mean = np.mean(spectral_centroid)
        
        # Extract spectral rolloff
        spectral_rolloff = librosa.feature.spectral_rolloff(y=y, sr=sr)
        rolloff_mean = np.mean(spectral_rolloff)
        
        # Extract zero crossing rate
        zcr = librosa.feature.zero_crossing_rate(y)
        zcr_mean = np.mean(zcr)
        
        # Extract chroma features
        chroma = librosa.feature.chroma_stft(y=y, sr=sr)
        chroma_mean = np.mean(chroma, axis=1)
        
        # Combine features into a single vector
        features = np.concatenate([
            mfccs_mean[:7],           # First 7 MFCCs
            [centroid_mean / 10000],  # Normalized spectral centroid
            [rolloff_mean / 10000],   # Normalized rolloff
            [zcr_mean * 10],          # Scaled ZCR
            chroma_mean[:10]          # First 10 chroma features
        ])
        
        # Normalize to 0-1 range
        features = (features - np.min(features)) / (np.max(features) - np.min(features) + 1e-6)
        
        return features.tolist()
        
    except Exception as e:
        print(f"Error extracting features: {e}")
        return _extract_simulated_features(audio_path)


def _extract_simulated_features(audio_path):
    """
    Generate simulated features when Librosa is not available.
    Uses file characteristics to create pseudo-random but consistent features.
    """
    # Use file size and name to generate consistent pseudo-random features
    file_size = os.path.getsize(audio_path) if os.path.exists(audio_path) else 1000
    seed = file_size % 1000
    np.random.seed(seed)
    
    # Generate 20-dimensional feature vector
    features = np.random.rand(20)
    features = features / np.linalg.norm(features)  # Normalize
    
    return features.tolist()


def compare_voices(user_embedding, munsyid_embeddings):
    """
    Compare user's voice embedding with all munsyid embeddings.
    Returns sorted list of matches with similarity scores.
    """
    user_vec = np.array(user_embedding)
    results = []
    
    for munsyid in munsyid_embeddings:
        munsyid_vec = np.array(munsyid['embedding'])
        
        # Calculate cosine similarity
        similarity = cosine_similarity(user_vec, munsyid_vec)
        
        # Convert to percentage (0-100)
        score = int(similarity * 100)
        
        results.append({
            'id': munsyid['id'],
            'name': munsyid['name'],
            'country': munsyid['country'],
            'photo': munsyid['photo'],
            'voice_type': munsyid['voice_type'],
            'characteristics': munsyid['characteristics'],
            'badge': munsyid['badge'],
            'score': min(score, 98)  # Cap at 98% for realism
        })
    
    # Sort by score descending
    results.sort(key=lambda x: x['score'], reverse=True)
    
    return results


def cosine_similarity(vec1, vec2):
    """
    Calculate cosine similarity between two vectors.
    """
    # Ensure same length
    min_len = min(len(vec1), len(vec2))
    vec1 = vec1[:min_len]
    vec2 = vec2[:min_len]
    
    dot_product = np.dot(vec1, vec2)
    norm1 = np.linalg.norm(vec1)
    norm2 = np.linalg.norm(vec2)
    
    if norm1 == 0 or norm2 == 0:
        return 0
    
    return dot_product / (norm1 * norm2)


def get_voice_description(top_match, score):
    """
    Generate a personalized voice description based on the match.
    """
    if score >= 85:
        intensity = "sangat mirip dengan"
    elif score >= 70:
        intensity = "memiliki kemiripan tinggi dengan"
    elif score >= 55:
        intensity = "memiliki nuansa vokal seperti"
    else:
        intensity = "memiliki sentuhan karakter vokal"
    
    return f"Suara Anda {intensity} {top_match['name']}. {top_match['characteristics']}"
