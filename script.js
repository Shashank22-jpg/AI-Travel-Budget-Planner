document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const apiKeyInput = document.getElementById('api-key');
    const toggleKeyBtn = document.getElementById('toggle-key-visibility');
    const promptInput = document.getElementById('prompt-input');
    const clearPromptBtn = document.getElementById('clear-prompt');
    const generateBtn = document.getElementById('generate-btn');
    const statusMessage = document.getElementById('status-message');
    
    const emptyState = document.getElementById('empty-state');
    const loadingState = document.getElementById('loading-state');
    const imageState = document.getElementById('image-state');
    const generatedImage = document.getElementById('generated-image');
    const downloadBtn = document.getElementById('download-btn');
    
    // Model Endpoint
    // We attempt to use a very stable, fast model first.
    const MODEL_URL = "https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-2-1";
    
    // State
    let currentImageBlob = null;
    let currentObjectUrl = null;

    // Load saved API key from localStorage if it exists
    const savedKey = localStorage.getItem('hf_api_key');
    if (savedKey) {
        apiKeyInput.value = savedKey;
    }

    // Toggle Password Visibility
    toggleKeyBtn.addEventListener('click', () => {
        const type = apiKeyInput.getAttribute('type') === 'password' ? 'text' : 'password';
        apiKeyInput.setAttribute('type', type);
        
        const icon = toggleKeyBtn.querySelector('i');
        if (type === 'text') {
            icon.classList.remove('fa-eye');
            icon.classList.add('fa-eye-slash');
        } else {
            icon.classList.remove('fa-eye-slash');
            icon.classList.add('fa-eye');
        }
    });

    // Clear Prompt Button visibility
    promptInput.addEventListener('input', () => {
        clearPromptBtn.style.display = promptInput.value.length > 0 ? 'block' : 'none';
    });

    clearPromptBtn.addEventListener('click', () => {
        promptInput.value = '';
        clearPromptBtn.style.display = 'none';
        promptInput.focus();
    });

    // Handle Enter key (Shift+Enter for new line)
    promptInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            generateImage();
        }
    });

    // Generate Button Click
    generateBtn.addEventListener('click', generateImage);

    // Download Button Click
    downloadBtn.addEventListener('click', () => {
        if (!currentObjectUrl) return;
        
        const a = document.createElement('a');
        a.href = currentObjectUrl;
        
        // Generate a filename based on prompt, truncated and formatted
        let filename = promptInput.value.trim().substring(0, 30).replace(/[^a-z0-9]/gi, '_').toLowerCase();
        if (!filename) filename = 'generated_image';
        
        a.download = `aura_${filename}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    });

    // Show status message function
    function showStatus(message, type = 'error') {
        statusMessage.textContent = message;
        statusMessage.className = `status-message ${type}`;
        
        // Clear message after 10 seconds if it's an error
        if (type === 'error') {
            setTimeout(() => {
                statusMessage.className = 'status-message';
                statusMessage.textContent = '';
            }, 10000); // give them more time to read
        }
    }

    // Set UI State function
    function setUIState(state) {
        // Hide all
        emptyState.classList.add('hidden');
        loadingState.classList.add('hidden');
        imageState.classList.add('hidden');

        // Reset button
        generateBtn.disabled = false;
        generateBtn.innerHTML = `
            <span class="btn-content">
                <i class="fa-solid fa-bolt"></i> Generate Image
            </span>
            <div class="btn-glow"></div>
        `;

        if (state === 'empty') {
            emptyState.classList.remove('hidden');
        } else if (state === 'loading') {
            loadingState.classList.remove('hidden');
            generateBtn.disabled = true;
            generateBtn.innerHTML = `
                <span class="btn-content">
                    <i class="fa-solid fa-circle-notch fa-spin"></i> Synthesizing...
                </span>
            `;
            statusMessage.className = 'status-message';
            statusMessage.textContent = '';
        } else if (state === 'image') {
            imageState.classList.remove('hidden');
            statusMessage.className = 'status-message';
            statusMessage.textContent = ''; // clear status
        }
    }

    // Core Generation Function
    async function generateImage() {
        const apiKey = apiKeyInput.value.trim();
        const prompt = promptInput.value.trim();

        // Validation
        if (!apiKey) {
            showStatus('Please provide a Hugging Face API key.', 'error');
            apiKeyInput.focus();
            return;
        }

        if (!prompt) {
            showStatus('Please enter a prompt to generate an image.', 'error');
            promptInput.focus();
            return;
        }

        // Save API key
        localStorage.setItem('hf_api_key', apiKey);

        // Update UI
        setUIState('loading');

        try {
            const response = await fetch(MODEL_URL, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${apiKey}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    inputs: prompt,
                    parameters: { }
                }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                let errorMessage = 'Failed to generate image. ';
                
                if (response.status === 401) {
                    errorMessage = 'Invalid API Key! Please check your token on huggingface.co/settings/tokens';
                } else if (response.status === 429) {
                    errorMessage = 'Rate limit exceeded. Please wait a minute and try again!';
                } else if (response.status === 503) {
                    // Usually "Model is loading"
                    errorMessage = errorData.error || 'Model is waking up! This takes ~20 seconds. Please try again.';
                } else {
                    errorMessage += errorData.error || `Error ${response.status}`;
                }
                
                throw new Error(errorMessage);
            }

            // Revoke old Object URL to prevent memory leaks
            if (currentObjectUrl) {
                URL.revokeObjectURL(currentObjectUrl);
            }

            const blob = await response.blob();
            currentImageBlob = blob;
            currentObjectUrl = URL.createObjectURL(blob);
            
            generatedImage.src = currentObjectUrl;
            
            // Wait for image to load before showing it
            generatedImage.onload = () => {
                setUIState('image');
                showStatus('Image generated successfully!', 'success');
                setTimeout(() => {
                    statusMessage.className = 'status-message';
                }, 3000);
            };

        } catch (error) {
            setUIState('empty');
            
            let message = error.message;
            if (message === 'Failed to fetch') {
                // Browsers often convert 401 errors into CORS issues -> "Failed to fetch"
                message = "Network error! Your token might be invalid (or lacks 'Read' permissions). Go to huggingface.co to double-check.";
            }

            showStatus(message, 'error');
            console.error('Generation Error:', error);
        }
    }
});
