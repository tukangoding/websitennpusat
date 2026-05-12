"""
Markdown Article Parser
Reads markdown files from content/articles folder and converts to HTML
"""

import os
import re
from datetime import datetime

def parse_frontmatter(content):
    """
    Parse YAML frontmatter from markdown content.
    Returns (metadata_dict, body_content)
    """
    frontmatter_pattern = r'^---\s*\n(.*?)\n---\s*\n(.*)$'
    match = re.match(frontmatter_pattern, content, re.DOTALL)
    
    if not match:
        return {}, content
    
    frontmatter_text = match.group(1)
    body = match.group(2)
    
    # Parse YAML-like frontmatter (simple key: value pairs)
    metadata = {}
    for line in frontmatter_text.strip().split('\n'):
        if ':' in line:
            key, value = line.split(':', 1)
            key = key.strip()
            value = value.strip()
            
            # Handle different types
            if key == 'id':
                value = int(value)
            elif key == 'date':
                # Keep as string for display
                pass
            
            metadata[key] = value
    
    return metadata, body


def markdown_to_html(markdown_text):
    """
    Convert markdown to HTML (simple implementation).
    For production, use a proper library like markdown or mistune.
    """
    html = markdown_text
    
    # Headers
    html = re.sub(r'^### (.+)$', r'<h3>\1</h3>', html, flags=re.MULTILINE)
    html = re.sub(r'^## (.+)$', r'<h2>\1</h2>', html, flags=re.MULTILINE)
    html = re.sub(r'^# (.+)$', r'<h1>\1</h1>', html, flags=re.MULTILINE)
    
    # Bold and italic
    html = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', html)
    html = re.sub(r'\*(.+?)\*', r'<em>\1</em>', html)
    
    # Links
    html = re.sub(r'\[(.+?)\]\((.+?)\)', r'<a href="\2">\1</a>', html)
    
    # Blockquotes
    html = re.sub(r'^> (.+)$', r'<blockquote>\1</blockquote>', html, flags=re.MULTILINE)
    
    # Unordered lists
    html = re.sub(r'^- (.+)$', r'<li>\1</li>', html, flags=re.MULTILINE)
    html = re.sub(r'(<li>.*</li>\n?)+', r'<ul>\g<0></ul>', html)
    
    # Paragraphs (wrap remaining text blocks)
    paragraphs = []
    current_para = []
    
    for line in html.split('\n'):
        line = line.strip()
        if line.startswith('<') or line == '':
            if current_para:
                paragraphs.append('<p>' + ' '.join(current_para) + '</p>')
                current_para = []
            if line:
                paragraphs.append(line)
        else:
            current_para.append(line)
    
    if current_para:
        paragraphs.append('<p>' + ' '.join(current_para) + '</p>')
    
    return '\n'.join(paragraphs)


def format_date(date_str):
    """
    Format date string to display format.
    Input: "2026-01-17" -> Output: "Jan 17, 2026"
    """
    try:
        date_obj = datetime.strptime(date_str, '%Y-%m-%d')
        return date_obj.strftime('%b %d, %Y')
    except:
        return date_str


def load_articles(articles_dir):
    """
    Load all markdown articles from directory.
    Returns list of article dictionaries sorted by date (newest first).
    """
    articles = []
    
    if not os.path.exists(articles_dir):
        return articles
    
    for filename in os.listdir(articles_dir):
        if filename.endswith('.md'):
            filepath = os.path.join(articles_dir, filename)
            
            try:
                with open(filepath, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                metadata, body = parse_frontmatter(content)
                html_content = markdown_to_html(body)
                
                article = {
                    'id': metadata.get('id', 0),
                    'title': metadata.get('title', 'Untitled'),
                    'category': metadata.get('category', 'General'),
                    'date': format_date(metadata.get('date', '')),
                    'date_raw': metadata.get('date', ''),
                    'image': metadata.get('image', ''),
                    'summary': metadata.get('summary', ''),
                    'content': html_content,
                    'filename': filename
                }
                
                articles.append(article)
                
            except Exception as e:
                print(f"Error loading {filename}: {e}")
    
    # Sort by date (newest first)
    articles.sort(key=lambda x: x.get('date_raw', ''), reverse=True)
    
    return articles


def get_article_by_id(articles_dir, article_id):
    """
    Get a single article by ID.
    """
    articles = load_articles(articles_dir)
    for article in articles:
        if article['id'] == article_id:
            return article
    return None
