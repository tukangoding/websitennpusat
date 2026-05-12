"""
Nasyid Nusantara - Munsyid Match API Server
Flask backend for voice comparison feature
"""

import os
import json
import uuid
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename

from voice_analyzer import extract_features, compare_voices, get_voice_description
from article_parser import load_articles, get_article_by_id

# Initialize Flask app
app = Flask(__name__)
CORS(app)  # Enable CORS for frontend access

# Configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'wav', 'mp3', 'webm', 'ogg', 'm4a'}
MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB max file size

# Articles directory (relative to project root)
ARTICLES_DIR = os.path.join(os.path.dirname(__file__), '..', 'content', 'articles')

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = MAX_CONTENT_LENGTH

# Ensure upload folder exists
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Load munsyid data
def load_munsyid_data():
    data_path = os.path.join(os.path.dirname(__file__), 'munsyid_data', 'profiles.json')
    with open(data_path, 'r', encoding='utf-8') as f:
        return json.load(f)

MUNSYID_DATA = load_munsyid_data()


def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'ok',
        'message': 'Munsyid Match API is running'
    })


# ==========================================
# ARTICLES API (Markdown-based)
# ==========================================

@app.route('/api/articles', methods=['GET'])
def get_articles():
    """Get all articles from markdown files"""
    articles = load_articles(ARTICLES_DIR)
    
    # Return without full content for list view
    articles_summary = [{
        'id': a['id'],
        'title': a['title'],
        'category': a['category'],
        'date': a['date'],
        'image': a['image'],
        'summary': a['summary']
    } for a in articles]
    
    return jsonify({
        'success': True,
        'count': len(articles_summary),
        'data': articles_summary
    })


@app.route('/api/articles/<int:article_id>', methods=['GET'])
def get_single_article(article_id):
    """Get single article with full content"""
    article = get_article_by_id(ARTICLES_DIR, article_id)
    
    if article:
        return jsonify({
            'success': True,
            'data': article
        })
    else:
        return jsonify({
            'success': False,
            'error': 'Article not found'
        }), 404




@app.route('/api/munsyid', methods=['GET'])
def get_munsyid_list():
    """Get list of all munsyid profiles"""
    munsyids = [{
        'id': m['id'],
        'name': m['name'],
        'country': m['country'],
        'photo': m['photo'],
        'voice_type': m['voice_type'],
        'badge': m['badge']
    } for m in MUNSYID_DATA['munsyids']]
    
    return jsonify({
        'success': True,
        'data': munsyids
    })


@app.route('/api/songs', methods=['GET'])
def get_sample_songs():
    """Get list of sample songs for recording"""
    return jsonify({
        'success': True,
        'data': MUNSYID_DATA['sample_songs']
    })


@app.route('/api/analyze', methods=['POST'])
def analyze_voice():
    """
    Analyze uploaded voice recording and compare with munsyid database.
    Accepts audio file upload.
    """
    # Check if file was uploaded
    if 'audio' not in request.files:
        return jsonify({
            'success': False,
            'error': 'No audio file provided'
        }), 400
    
    file = request.files['audio']
    
    if file.filename == '':
        return jsonify({
            'success': False,
            'error': 'No file selected'
        }), 400
    
    if not allowed_file(file.filename):
        return jsonify({
            'success': False,
            'error': 'Invalid file type. Allowed: wav, mp3, webm, ogg, m4a'
        }), 400
    
    try:
        # Save uploaded file temporarily
        filename = f"{uuid.uuid4()}_{secure_filename(file.filename)}"
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        # Extract voice features
        user_embedding = extract_features(filepath)
        
        # Compare with munsyid database
        matches = compare_voices(user_embedding, MUNSYID_DATA['munsyids'])
        
        # Get top 3 matches
        top_matches = matches[:3]
        
        # Generate voice description for top match
        if top_matches:
            description = get_voice_description(top_matches[0], top_matches[0]['score'])
        else:
            description = "Analisis suara tidak dapat dilakukan."
        
        # Clean up uploaded file
        try:
            os.remove(filepath)
        except:
            pass
        
        return jsonify({
            'success': True,
            'data': {
                'top_match': top_matches[0] if top_matches else None,
                'all_matches': top_matches,
                'description': description,
                'analyzed_at': str(uuid.uuid4())[:8]  # Unique analysis ID
            }
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Analysis failed: {str(e)}'
        }), 500


@app.route('/api/demo-analyze', methods=['POST'])
def demo_analyze():
    """
    Demo endpoint that returns simulated results without actual audio processing.
    Useful for testing frontend without audio file.
    """
    import random
    
    # Shuffle munsyid list and pick random scores
    munsyids = MUNSYID_DATA['munsyids'].copy()
    random.shuffle(munsyids)
    
    # Generate random but realistic scores
    scores = sorted([random.randint(45, 95) for _ in range(3)], reverse=True)
    
    top_matches = []
    for i, munsyid in enumerate(munsyids[:3]):
        top_matches.append({
            'id': munsyid['id'],
            'name': munsyid['name'],
            'country': munsyid['country'],
            'photo': munsyid['photo'],
            'voice_type': munsyid['voice_type'],
            'characteristics': munsyid['characteristics'],
            'badge': munsyid['badge'],
            'score': scores[i]
        })
    
    description = get_voice_description(top_matches[0], top_matches[0]['score'])
    
    return jsonify({
        'success': True,
        'data': {
            'top_match': top_matches[0],
            'all_matches': top_matches,
            'description': description,
            'analyzed_at': str(uuid.uuid4())[:8]
        }
    })


if __name__ == '__main__':
    print("=" * 50)
    print("Munsyid Match API Server")
    print("=" * 50)
    print(f"Loaded {len(MUNSYID_DATA['munsyids'])} munsyid profiles")
    print(f"Loaded {len(MUNSYID_DATA['sample_songs'])} sample songs")
    print("=" * 50)
    print("Starting server on http://localhost:5000")
    print("=" * 50)
    
    app.run(host='0.0.0.0', port=5000, debug=True)
