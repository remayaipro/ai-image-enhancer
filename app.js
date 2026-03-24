/**
 * AI Image Enhancer
 * Powered by FLUX.2 [dev] on Cloudflare Workers AI
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "GET") {
      return new Response(html, {
        headers: { "Content-Type": "text/html" }
      });
    }

    if (request.method === "POST") {
      return await handleEnhance(request, env);
    }

    return new Response("Method not allowed", { status: 405 });
  }
};

async function handleEnhance(request, env) {
  try {
    const formData = await request.formData();
    const imageFile = formData.get("image");
    const prompt = formData.get("prompt");
    const width = formData.get("width") || "1024";
    const height = formData.get("height") || "1024";

    if (!imageFile) {
      return jsonError("Please upload an image");
    }

    if (!prompt) {
      return jsonError("Please enter a prompt to enhance the image");
    }

    const accountId = "ba4047b60c7a96d74233b69c46831a61";
    const apiToken = env.CF_API_TOKEN || "cfat_iYnIArpG1S1p1ejLNkN9JoFf94T8weVbBH8IfcUHef5691f5";

    // Read the uploaded image
    const imageBuffer = await imageFile.arrayBuffer();
    
    // Build multipart form data manually
    const boundary = "----FormBoundary" + Math.random().toString(36).substring(2);
    const imageBase64 = btoa(String.fromCharCode(...new Uint8Array(imageBuffer)));
    
    const body = `--${boundary}\r\n` +
      `Content-Disposition: form-data; name="prompt"\r\n\r\n${prompt}\r\n` +
      `--${boundary}\r\n` +
      `Content-Disposition: form-data; name="width"\r\n\r\n${width}\r\n` +
      `--${boundary}\r\n` +
      `Content-Disposition: form-data; name="height"\r\n\r\n${height}\r\n` +
      `--${boundary}\r\n` +
      `Content-Disposition: form-data; name="image"; filename="image.png"\r\n` +
      `Content-Type: ${imageFile.type || "image/png"}\r\n\r\n${imageBase64}\r\n` +
      `--${boundary}--\r\n`;

    // Call Cloudflare AI API directly using REST
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-2-dev`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiToken}`,
          'Content-Type': `multipart/form-data; boundary=${boundary}`
        },
        body: body
      }
    );

    const result = await response.json();

    if (!result.success) {
      return jsonError(result.errors?.[0]?.message || 'AI enhancement failed');
    }

    return new Response(JSON.stringify({
      success: true,
      image: `data:image/png;base64,${result.result.image}`
    }), {
      headers: { "Content-Type": "application/json" }
    });

  } catch (e) {
    return jsonError(e.message);
  }
}

function jsonError(msg) {
  return new Response(JSON.stringify({ error: msg }), {
    status: 400,
    headers: { "Content-Type": "application/json" }
  });
}

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI Image Enhancer | Transform Your Images</title>
  <meta name="description" content="Enhance your images with AI. Upload an image and describe how you want to transform it.">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f0c29 100%);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 40px 20px;
    }
    .container {
      background: rgba(255,255,255,0.98);
      border-radius: 24px;
      padding: 40px;
      max-width: 800px;
      width: 100%;
      box-shadow: 0 25px 80px rgba(0,0,0,0.5);
    }
    .header { text-align: center; margin-bottom: 30px; }
    .logo { font-size: 48px; margin-bottom: 10px; }
    h1 { color: #1a1a2e; margin-bottom: 8px; font-size: 28px; }
    .tagline { color: #666; font-size: 15px; }
    .model-badge {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      color: white;
      padding: 6px 16px;
      border-radius: 20px;
      font-size: 12px;
      display: inline-block;
      margin-top: 15px;
      font-weight: 500;
    }
    
    .upload-section {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 25px;
    }
    @media (max-width: 600px) {
      .upload-section { grid-template-columns: 1fr; }
    }
    
    .image-box {
      background: #f8f9fa;
      border: 3px dashed #e5e7eb;
      border-radius: 16px;
      padding: 30px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s;
      min-height: 200px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    .image-box:hover { border-color: #f59e0b; background: #fffbeb; }
    .image-box.has-image { border-style: solid; border-color: #f59e0b; }
    .image-box img { max-width: 100%; max-height: 180px; border-radius: 8px; }
    .image-box .placeholder { font-size: 40px; margin-bottom: 10px; }
    .image-box p { color: #666; font-size: 14px; }
    .image-box input { display: none; }
    
    .input-group { margin-bottom: 20px; }
    .input-group label { 
      display: block; 
      font-size: 13px; 
      color: #333; 
      margin-bottom: 10px; 
      font-weight: 600;
    }
    textarea {
      width: 100%;
      padding: 16px;
      border: 2px solid #e5e7eb;
      border-radius: 14px;
      font-size: 15px;
      resize: vertical;
      min-height: 100px;
      font-family: inherit;
      transition: border-color 0.3s;
    }
    textarea:focus { outline: none; border-color: #f59e0b; }
    
    .options {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 25px;
    }
    .option-group label { 
      display: block; 
      font-size: 13px; 
      color: #333; 
      margin-bottom: 8px; 
      font-weight: 600;
    }
    .option-group select {
      width: 100%;
      padding: 12px;
      border: 2px solid #e5e7eb;
      border-radius: 10px;
      font-size: 14px;
      background: white;
      cursor: pointer;
    }
    
    .btn {
      width: 100%;
      padding: 18px;
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      color: white;
      border: none;
      border-radius: 14px;
      font-size: 17px;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s;
      box-shadow: 0 4px 15px rgba(245, 158, 11, 0.4);
    }
    .btn:hover { 
      transform: translateY(-2px); 
      box-shadow: 0 6px 20px rgba(245, 158, 11, 0.5);
    }
    .btn:disabled { opacity: 0.7; cursor: not-allowed; transform: none; }
    
    .result {
      margin-top: 30px;
      display: none;
      animation: fadeIn 0.5s ease;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .result.show { display: block; }
    .result-images {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }
    @media (max-width: 600px) {
      .result-images { grid-template-columns: 1fr; }
    }
    .result-img-container {
      text-align: center;
    }
    .result-img-container h4 { margin-bottom: 10px; color: #333; font-size: 14px; }
    .result-img {
      width: 100%;
      border-radius: 12px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.2);
    }
    .download-btn {
      display: block;
      width: 100%;
      padding: 12px;
      background: #10b981;
      color: white;
      text-align: center;
      text-decoration: none;
      border-radius: 10px;
      margin-top: 12px;
      font-weight: 600;
      font-size: 14px;
    }
    
    .loading {
      text-align: center;
      padding: 50px;
    }
    .spinner {
      width: 50px;
      height: 50px;
      border: 4px solid #e5e7eb;
      border-top-color: #f59e0b;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 20px;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    
    .error {
      background: #fef2f2;
      color: #dc2626;
      padding: 16px;
      border-radius: 12px;
      margin-top: 20px;
      font-size: 14px;
    }
    
    .examples {
      margin-top: 25px;
      padding: 20px;
      background: #f8f9fa;
      border-radius: 14px;
    }
    .examples-title {
      font-size: 12px;
      color: #666;
      margin-bottom: 12px;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .example-tags { display: flex; flex-wrap: wrap; gap: 8px; }
    .example-tag {
      background: white;
      padding: 6px 14px;
      border-radius: 20px;
      font-size: 12px;
      color: #f59e0b;
      cursor: pointer;
      border: 1px solid #e5e7eb;
      transition: all 0.2s;
    }
    .example-tag:hover {
      background: #f59e0b;
      color: white;
    }
    
    .pricing {
      text-align: center;
      margin-top: 25px;
      font-size: 12px;
      color: #999;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">✨</div>
      <h1>AI Image Enhancer</h1>
      <p class="tagline">Upload an image and let AI transform it</p>
      <span class="model-badge">Powered by FLUX.2 [dev]</span>
    </div>
    
    <div class="upload-section">
      <div class="image-box" id="uploadBox" onclick="document.getElementById('imageInput').click()">
        <div class="placeholder">📤</div>
        <p>Click to upload your image</p>
        <p style="font-size: 12px; color: #999;">PNG, JPG, WebP</p>
      </div>
      <input type="file" id="imageInput" accept="image/*" style="display: none;">
      
      <div class="input-group" style="margin-bottom: 0;">
        <label>Describe how to enhance</label>
        <textarea id="prompt" placeholder="Make it more vibrant, add dramatic lighting, transform into oil painting style..."></textarea>
      </div>
    </div>
    
    <div class="options">
      <div class="option-group">
        <label>Width</label>
        <select id="width">
          <option value="512">512px</option>
          <option value="768">768px</option>
          <option value="1024" selected>1024px</option>
        </select>
      </div>
      <div class="option-group">
        <label>Height</label>
        <select id="height">
          <option value="512">512px</option>
          <option value="768">768px</option>
          <option value="1024" selected>1024px</option>
        </select>
      </div>
    </div>
    
    <button class="btn" id="enhanceBtn" onclick="enhanceImage()">✨ Enhance Image</button>
    
    <div class="error" id="error" style="display: none;"></div>
    
    <div class="result" id="result"></div>
    
    <div class="examples">
      <div class="examples-title">Try these prompts</div>
      <div class="example-tags">
        <span class="example-tag" onclick="setPrompt('Make it more vibrant and colorful')">Vibrant</span>
        <span class="example-tag" onclick="setPrompt('Transform into anime style')">Anime</span>
        <span class="example-tag" onclick="setPrompt('Add dramatic sunset lighting')">Sunset</span>
        <span class="example-tag" onclick="setPrompt('Make it look like oil painting')">Oil Painting</span>
        <span class="example-tag" onclick="setPrompt('Enhance details and sharpness')">HD Detail</span>
      </div>
    </div>
    
    <div class="pricing">
      Pricing: $0.00021 per input 512x512 tile, per step<br>
      Free tier includes 10K AI requests/day
    </div>
  </div>

  <script>
    const imageInput = document.getElementById('imageInput');
    const uploadBox = document.getElementById('uploadBox');
    
    imageInput.addEventListener('change', () => {
      if (imageInput.files.length) {
        const file = imageInput.files[0];
        const reader = new FileReader();
        reader.onload = (e) => {
          uploadBox.innerHTML = '<img src="' + e.target.result + '" alt="Preview"><p style="margin-top:10px">' + file.name + '</p>';
          uploadBox.classList.add('has-image');
        };
        reader.readAsDataURL(file);
      }
    });
    
    function setPrompt(text) {
      document.getElementById('prompt').value = text;
    }
    
    async function enhanceImage() {
      if (!imageInput.files.length) {
        showError('Please upload an image first');
        return;
      }
      
      const prompt = document.getElementById('prompt').value.trim();
      if (!prompt) {
        showError('Please enter a prompt to enhance the image');
        return;
      }
      
      const btn = document.getElementById('enhanceBtn');
      const result = document.getElementById('result');
      
      btn.disabled = true;
      btn.textContent = '✨ Enhancing...';
      hideError();
      result.classList.remove('show');
      
      result.innerHTML = '<div class="loading"><div class="spinner"></div><p>AI is enhancing your image...</p></div>';
      result.classList.add('show');
      
      try {
        const formData = new FormData();
        formData.append('image', imageInput.files[0]);
        formData.append('prompt', prompt);
        formData.append('width', document.getElementById('width').value);
        formData.append('height', document.getElementById('height').value);
        
        const response = await fetch('/', { method: 'POST', body: formData });
        const data = await response.json();
        
        if (!response.ok) throw new Error(data.error || 'Enhancement failed');
        
        result.innerHTML = \`
          <div class="result-images">
            <div class="result-img-container">
              <h4>📤 Original</h4>
              <img class="result-img" src="\${uploadBox.querySelector('img').src}" alt="Original">
            </div>
            <div class="result-img-container">
              <h4>✨ Enhanced</h4>
              <img class="result-img" src="\${data.image}" alt="Enhanced">
              <a class="download-btn" href="\${data.image}" download="enhanced-image.png">📥 Download</a>
            </div>
          </div>
        \`;
        
      } catch (err) {
        showError(err.message);
        result.classList.remove('show');
      } finally {
        btn.disabled = false;
        btn.textContent = '✨ Enhance Image';
      }
    }
    
    function showError(msg) {
      const el = document.getElementById('error');
      el.textContent = msg;
      el.style.display = 'block';
    }
    
    function hideError() {
      document.getElementById('error').style.display = 'none';
    }
  </script>
</body>
</html>`