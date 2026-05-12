// ==========================================
// FIREBASE CONFIGURATION
// ==========================================
// Nasyid Nusantara Firebase Project
// ==========================================

const firebaseConfig = {
    apiKey: "AIzaSyC6n5HYHLE2tQDabg8pjtstzHbHaauMT3I",
    authDomain: "nasyid-nusantara.firebaseapp.com",
    projectId: "nasyid-nusantara",
    storageBucket: "nasyid-nusantara.firebasestorage.app",
    messagingSenderId: "945576853300",
    appId: "1:945576853300:web:a40523444af65df1696f61",
    measurementId: "G-PVET3NKQG1"
};

// Initialize Firebase (using compat SDK loaded from CDN in index.html)
firebase.initializeApp(firebaseConfig);

// Initialize Firestore
const db = firebase.firestore();

// ==========================================
// PUBLIC COMMENT SYSTEM (PHP BACKEND)
// ==========================================

// Endpoint menuju API backend
const API_URL = 'api/comments.php'; 

// Add a new comment to an article
async function addComment(articleId, authorName, commentText, parentId = '') {
    if (!authorName.trim() || !commentText.trim()) {
        alert('Mohon isi nama dan komentar Anda.');
        return false;
    }

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                articleId: articleId,
                author: authorName.trim(),
                content: commentText.trim(),
                parentId: parentId
            })
        });

        const result = await response.json();
        
        if (result.success) {
            // Kasih tau sistem bahwa kita habis komen agar direload langsung
            window.dispatchEvent(new CustomEvent('commentsUpdated', { detail: { articleId } }));
            return true;
        } else {
            console.error('Server error:', result.error);
            alert(result.error || 'Gagal mengirim komentar.');
            return false;
        }
    } catch (error) {
        console.error('Network error adding comment:', error);
        alert('Gagal mengirim komentar. Mohon periksa koneksi internet server Anda.');
        return false;
    }
}

// Load comments for an article
function loadComments(articleId, containerElement) {
    let isPolling = true; // flag agar server tidak diserang req jika modal sudah ditutup
    
    async function fetchAndRender() {
        if (!isPolling) return; 
        
        try {
            const response = await fetch(`${API_URL}?articleId=${articleId}`);
            const result = await response.json();
            
            if (result.success) {
                const articleComments = result.data;

                if (articleComments.length === 0) {
                    containerElement.innerHTML = '<p class="text-nn-gray text-sm italic">Belum ada komentar. Jadilah yang pertama!</p>';
                    return;
                }

                const parents = articleComments.filter(c => !c.parentId);
                const replies = articleComments.filter(c => c.parentId);

                let newHTML = '';
                
                // Helper to render HTML for a comment box
                const renderBox = (comment, isReply) => {
                    const commentDate = new Date(comment.timestamp).toLocaleDateString('id-ID', {
                        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                    });
                    
                    const marginClass = isReply ? "ml-8 sm:ml-12 border-l-2 border-nn-amber/30 border-y-0 border-r-0 pl-4 mt-3" : "mb-3";
                    
                    return `
                        <div class="bg-nn-offwhite rounded-xl p-4 ${marginClass}">
                            <div class="flex flex-col sm:flex-row sm:items-center justify-between mb-2">
                                <span class="font-semibold text-nn-black text-sm">${comment.author}</span>
                                <span class="text-nn-gray text-xs mt-1 sm:mt-0">${commentDate}</span>
                            </div>
                            <p class="text-nn-black/80 text-sm whitespace-pre-wrap mb-3">${comment.content}</p>
                            ${!isReply ? `<button class="text-xs text-nn-amber hover:text-nn-amber-dark font-medium transition-colors" onclick="setReply('${comment.id}', '${comment.author.replace(/'/g, "\\'")}')">Kirim Balasan 💬</button>` : ''}
                        </div>
                    `;
                };

                parents.forEach((parent) => {
                    newHTML += renderBox(parent, false);
                    
                    // Render replies below parent
                    const parentReplies = replies.filter(r => r.parentId === parent.id);
                    parentReplies.sort((a,b) => a.timestamp - b.timestamp).forEach(reply => {
                        newHTML += renderBox(reply, true);
                    });
                });
                
                // Mencegah kedip (flickering) jika HTML identik
                if (containerElement.innerHTML !== newHTML) {
                    containerElement.innerHTML = newHTML;
                }
            }
        } catch (error) {
            console.error('Error fetching comments:', error);
            if (containerElement.innerHTML.includes('Memuat')) {
                containerElement.innerHTML = '<p class="text-red-500 text-sm">Gagal terhubung ke server API. Pastikan file api/comments.php telah diunggah ke hosting.</p>';
            }
        }
    }
    
    // Tampilan awal memuat
    containerElement.innerHTML = '<p class="text-nn-gray text-sm italic">Menghubungkan ke server komentar...</p>';
    fetchAndRender();
    
    // Auto-polling (Tarik data server tiap 10 detik agar realtime seperti chat)
    const pollInterval = setInterval(fetchAndRender, 10000);
    
    // Deteksi jika user baru submit komen (langsung render, gak nunggu 10 detik)
    const listener = (e) => {
        if (e.detail.articleId === articleId) {
            fetchAndRender();
        }
    };
    window.addEventListener('commentsUpdated', listener);
    
    // Return fungsi untuk "hancurkan" looper saat modal di closed
    return () => {
        isPolling = false;
        clearInterval(pollInterval);
        window.removeEventListener('commentsUpdated', listener);
    };
}

// Global variable for app.js to hold the clear interval function
let unsubscribeComments = null;
