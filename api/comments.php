<?php
// Simple JSON-based public comment API
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // Allow local development
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests for CORS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// File that stores all our comments
$file = 'comments.json';

// Initialize the file if it doesn't exist
if (!file_exists($file)) {
    file_put_contents($file, json_encode([]));
}

// ==========================================
// HANDLE GET: Fetch comments for an article
// ==========================================
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $articleId = isset($_GET['articleId']) ? (int)$_GET['articleId'] : null;
    
    if (!$articleId) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Article ID is required']);
        exit;
    }

    $comments = json_decode(file_get_contents($file), true) ?: [];
    
    // Filter comments by articleId
    $filtered = array_filter($comments, function($c) use ($articleId) {
        return (int)$c['articleId'] === $articleId && $c['approved'] === true;
    });
    
    // Sort by timestamp descending (newest first)
    usort($filtered, function($a, $b) {
        return $b['timestamp'] - $a['timestamp'];
    });
    
    echo json_encode(['success' => true, 'data' => array_values($filtered)]);
    exit;
}

// ==========================================
// HANDLE POST: Submit a new comment
// ==========================================
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    $articleId = isset($input['articleId']) ? (int)$input['articleId'] : 0;
    $author = isset($input['author']) ? trim($input['author']) : '';
    $content = isset($input['content']) ? trim($input['content']) : '';
    $parentId = isset($input['parentId']) ? trim($input['parentId']) : '';
    
    if (empty($author) || empty($content)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Mohon lengkapi nama dan komentar.']);
        exit;
    }
    
    $comments = json_decode(file_get_contents($file), true) ?: [];
    
    // Prevent XSS directly at the backend
    $safeAuthor = htmlspecialchars($author, ENT_QUOTES, 'UTF-8');
    $safeContent = htmlspecialchars($content, ENT_QUOTES, 'UTF-8');

    $newComment = [
        'id' => uniqid('cmt_'),
        'parentId' => $parentId,
        'articleId' => $articleId,
        'author' => $safeAuthor,
        'content' => $safeContent,
        'timestamp' => round(microtime(true) * 1000), // match JS millisecond timestamp format
        'approved' => true
    ];
    
    $comments[] = $newComment;
    
    // Save to file
    file_put_contents($file, json_encode($comments, JSON_PRETTY_PRINT));
    
    echo json_encode(['success' => true, 'data' => $newComment]);
    exit;
}

http_response_code(405);
echo json_encode(['success' => false, 'error' => 'Method not allowed']);
?>
