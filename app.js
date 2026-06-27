// C:\Users\hp\.gemini\antigravity\scratch\word-unscrambler\app.js

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const lettersInput = document.getElementById('letters-input');
    const clearBtn = document.getElementById('clear-btn');
    const solveBtn = document.getElementById('solve-btn');
    const btnSpinner = document.getElementById('btn-spinner');
    const btnText = solveBtn.querySelector('.btn-text');
    const errorBox = document.getElementById('error-box');
    const errorMessage = document.getElementById('error-message');
    
    const resultsSection = document.getElementById('results-section');
    const resultsStats = document.getElementById('results-stats');
    const exactGroup = document.getElementById('exact-group');
    const exactWordsContainer = document.getElementById('exact-words');
    const subwordsGroup = document.getElementById('subwords-group');
    const subwordsWordsContainer = document.getElementById('subwords-words');
    const noResultsBox = document.getElementById('no-results-box');
    
    const meaningSection = document.getElementById('meaning-section');
    const meaningPlaceholder = document.getElementById('meaning-placeholder');
    const meaningContent = document.getElementById('meaning-content');

    // Host configuration - handles local execution
    const API_URL = 'api/unscramble.php';

    // Format & filter input to letters only
    lettersInput.addEventListener('input', (e) => {
        let val = e.target.value;
        // Strip non-alphabet characters
        val = val.replace(/[^a-zA-Z]/g, '');
        e.target.value = val;

        // Toggle clear button
        if (val.length > 0) {
            clearBtn.style.display = 'block';
        } else {
            clearBtn.style.display = 'none';
        }
        
        hideError();
    });

    // Clear input handler
    clearBtn.addEventListener('click', () => {
        lettersInput.value = '';
        clearBtn.style.display = 'none';
        lettersInput.focus();
        hideError();
    });

    // Enter key press triggers solve
    lettersInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            solveBtn.click();
        }
    });

    // Solve handler
    solveBtn.addEventListener('click', async () => {
        const letters = lettersInput.value.trim().toLowerCase();
        
        if (letters.length < 2) {
            showError('Please enter at least 2 letters.');
            return;
        }

        setLoading(true);
        hideError();

        try {
            const response = await fetch(`${API_URL}?letters=${encodeURIComponent(letters)}`);
            const data = await response.json();

            if (!response.ok || data.status === 'error') {
                showError(data.message || 'An error occurred while solving.');
                resultsSection.style.display = 'none';
                return;
            }

            renderResults(data);
        } catch (error) {
            console.error('Fetch error:', error);
            showError('Unable to connect to the backend server. Make sure your PHP server is running, and that you are loading this page via http://localhost/ (e.g. http://localhost/word-unscrambler/) instead of opening the HTML file directly.');
            resultsSection.style.display = 'none';
        } finally {
            setLoading(false);
        }
    });

    // Helper functions
    function setLoading(isLoading) {
        if (isLoading) {
            solveBtn.disabled = true;
            btnSpinner.style.display = 'inline-block';
            btnText.textContent = 'Unscrambling...';
        } else {
            solveBtn.disabled = false;
            btnSpinner.style.display = 'none';
            btnText.textContent = 'Unscramble Letters';
        }
    }

    function showError(msg) {
        errorMessage.textContent = msg;
        errorBox.style.display = 'flex';
    }

    function hideError() {
        errorBox.style.display = 'none';
    }

    function renderResults(data) {
        const exact = data.results.exact || [];
        const subwords = data.results.subwords || [];
        const total = data.counts.total;

        // Update stats
        resultsStats.textContent = `${total} word${total !== 1 ? 's' : ''} found in ${data.execution_time_ms}ms`;
        resultsSection.style.display = 'block';

        // Clear containers
        exactWordsContainer.innerHTML = '';
        subwordsWordsContainer.innerHTML = '';

        if (total === 0) {
            exactGroup.style.display = 'none';
            subwordsGroup.style.display = 'none';
            noResultsBox.style.display = 'block';
            return;
        }

        noResultsBox.style.display = 'none';

        // Render Exact Matches
        if (exact.length > 0) {
            exact.forEach(word => {
                const card = createWordCard(word, true);
                exactWordsContainer.appendChild(card);
            });
            exactGroup.style.display = 'block';
        } else {
            exactGroup.style.display = 'none';
        }

        // Render Sub-words
        if (subwords.length > 0) {
            subwords.forEach(word => {
                const card = createWordCard(word, false);
                subwordsWordsContainer.appendChild(card);
            });
            subwordsGroup.style.display = 'block';
        } else {
            subwordsGroup.style.display = 'none';
        }
    }

    function createWordCard(word, isExact) {
        const card = document.createElement('div');
        card.className = `word-card ${isExact ? 'exact-match' : ''}`;
        card.innerHTML = `${word} <span class="word-card-length">${word.length}</span>`;
        
        // Handle click event to fetch definition
        card.addEventListener('click', () => {
            fetchDefinition(word);
        });
        
        return card;
    }

    // Dictionary Integration
    async function fetchDefinition(word) {
        // Prepare UI state
        meaningPlaceholder.style.display = 'none';
        meaningContent.style.display = 'block';
        meaningSection.classList.remove('empty');
        
        meaningContent.innerHTML = `
            <div style="text-align: center; padding: 2rem 0;">
                <div class="spinner" style="display: inline-block; border-top-color: var(--accent-cyan);"></div>
                <p style="margin-top: 1rem; color: var(--text-muted);">Fetching definition of "${word}"...</p>
            </div>
        `;

        try {
            const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
            if (!res.ok) {
                throw new Error('Definition not found');
            }
            
            const data = await res.json();
            renderDefinition(data[0]);
        } catch (error) {
            meaningContent.innerHTML = `
                <h3 class="word-definition-title" style="color: var(--accent-pink);">${word}</h3>
                <p style="color: var(--text-muted); margin-top: 1rem;">No definition found in the online dictionary for this word.</p>
                <p style="font-size: 0.85rem; margin-top: 0.5rem; color: var(--text-muted);">
                    Sometimes less common words, abbreviations, or regional forms are missing from the dictionary index.
                </p>
            `;
        }
    }

    function renderDefinition(entry) {
        const word = entry.word;
        const phonetic = entry.phonetic || (entry.phonetics && entry.phonetics.find(p => p.text)?.text) || '';
        const audioUrl = entry.phonetics && entry.phonetics.find(p => p.audio && p.audio.length > 0)?.audio;

        let html = `
            <div class="word-definition-title">
                <span>${word}</span>
                ${phonetic ? `<span class="phonetic">${phonetic}</span>` : ''}
                ${audioUrl ? `
                    <button class="synonym-badge" id="audio-btn" style="border: none; cursor: pointer; padding: 0.3rem 0.6rem;">
                        🔊 Listen
                    </button>
                ` : ''}
            </div>
            
            <div class="definition-scroll" style="margin-top: 1.5rem;">
        `;

        entry.meanings.forEach(meaning => {
            html += `
                <div class="part-of-speech-block">
                    <span class="part-of-speech">${meaning.partOfSpeech}</span>
                    <div style="display: flex; flex-direction: column; gap: 0.75rem;">
            `;

            meaning.definitions.slice(0, 3).forEach(def => {
                html += `
                    <div class="definition-item">
                        <p class="definition-text">${def.definition}</p>
                        ${def.example ? `<p class="definition-example">"${def.example}"</p>` : ''}
                    </div>
                `;
            });

            if (meaning.synonyms && meaning.synonyms.length > 0) {
                html += `
                    <div style="margin-top: 0.5rem;">
                        <span style="font-size: 0.8rem; color: var(--text-muted); font-weight: 600; text-transform: uppercase;">Synonyms:</span>
                        <div class="synonyms-list">
                `;
                meaning.synonyms.slice(0, 5).forEach(syn => {
                    html += `<span class="synonym-badge synonym-click" data-word="${syn}">${syn}</span>`;
                });
                html += `
                        </div>
                    </div>
                `;
            }

            html += `
                    </div>
                </div>
            `;
        });

        html += `</div>`;
        meaningContent.innerHTML = html;

        // Bind audio listener
        if (audioUrl) {
            document.getElementById('audio-btn').addEventListener('click', () => {
                const audio = new Audio(audioUrl);
                audio.play().catch(err => console.log('Audio playback error:', err));
            });
        }

        // Bind synonym click listeners
        document.querySelectorAll('.synonym-click').forEach(elem => {
            elem.addEventListener('click', (e) => {
                const targetWord = e.target.getAttribute('data-word');
                // Automatically set input value, solve it, and get definition
                lettersInput.value = targetWord;
                clearBtn.style.display = 'block';
                solveBtn.click();
                fetchDefinition(targetWord);
            });
        });
    }
});
