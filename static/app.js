const fileInput = document.getElementById("fileInput");
const dropZone = document.getElementById("dropZone");
const selectButton = document.getElementById("selectButton");
const changeButton = document.getElementById("changeButton");
const uploadContent = document.getElementById("uploadContent");
const selectedFile = document.getElementById("selectedFile");
const fileName = document.getElementById("fileName");
const fileSize = document.getElementById("fileSize");
const removeButton = document.getElementById("removeButton");
const downloadButton = document.getElementById("downloadButton");
const statusText = document.getElementById("status");
const progressTrack = document.getElementById("progressTrack");
const previewGrid = document.getElementById("previewGrid");
const originalPreview = document.getElementById("originalPreview");
const resultPreview = document.getElementById("resultPreview");

let selectedImage = null;
let originalUrl = null;
let resultUrl = null;

function formatSize(bytes) {
  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(0)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function chooseFile(file) {
  if (!file) return;
  const allowed = ["image/png", "image/jpeg", "image/tiff"];
  const extensionAllowed = /\.(png|jpe?g|tiff?)$/i.test(file.name);
  if (!allowed.includes(file.type) && !extensionAllowed) {
    statusText.textContent = "Please choose a PNG, JPG, JPEG or TIFF image.";
    return;
  }
  if (file.size > 20 * 1024 * 1024) {
    statusText.textContent = "This file is too large. Maximum size is 20 MB.";
    return;
  }
  selectedImage = file;
  if (originalUrl) URL.revokeObjectURL(originalUrl);
  if (resultUrl) URL.revokeObjectURL(resultUrl);
  originalUrl = URL.createObjectURL(file);
  resultUrl = null;

  fileName.textContent = file.name;
  fileSize.textContent = formatSize(file.size);
  originalPreview.src = originalUrl;
  resultPreview.removeAttribute("src");
  uploadContent.hidden = true;
  selectedFile.hidden = false;
  removeButton.disabled = false;
  downloadButton.hidden = true;
  previewGrid.hidden = true;
  progressTrack.hidden = true;
  statusText.textContent = "Image ready. Click Remove Background.";
}

selectButton.addEventListener("click", (event) => {
  event.stopPropagation();
  fileInput.click();
});
changeButton.addEventListener("click", (event) => {
  event.stopPropagation();
  fileInput.click();
});
dropZone.addEventListener("click", (event) => {
  if (event.target.closest("button")) return;
  fileInput.click();
});
dropZone.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    fileInput.click();
  }
});
fileInput.addEventListener("change", () => chooseFile(fileInput.files[0]));

["dragenter", "dragover"].forEach(type => dropZone.addEventListener(type, event => {
  event.preventDefault();
  dropZone.classList.add("dragover");
}));
["dragleave", "drop"].forEach(type => dropZone.addEventListener(type, event => {
  event.preventDefault();
  dropZone.classList.remove("dragover");
}));
dropZone.addEventListener("drop", event => chooseFile(event.dataTransfer.files[0]));

removeButton.addEventListener("click", async () => {
  if (!selectedImage) return;
  const body = new FormData();
  body.append("image", selectedImage);

  removeButton.disabled = true;
  downloadButton.hidden = true;
  progressTrack.hidden = false;
  progressTrack.classList.add("busy");
  statusText.textContent = "Removing background… this may take a moment on the first run.";

  try {
    const response = await fetch("/remove-background", { method: "POST", body });
    if (!response.ok) {
      let message = "Could not remove the background.";
      try { message = (await response.json()).error || message; } catch (_) {}
      throw new Error(message);
    }
    const blob = await response.blob();
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    resultUrl = URL.createObjectURL(blob);
    resultPreview.src = resultUrl;
    previewGrid.hidden = false;
    downloadButton.href = resultUrl;
    downloadButton.hidden = false;
    statusText.textContent = "Background removed successfully!";
  } catch (error) {
    statusText.textContent = error.message || "Something went wrong. Please try again.";
  } finally {
    progressTrack.classList.remove("busy");
    progressTrack.hidden = true;
    removeButton.disabled = false;
  }
});

window.addEventListener("beforeunload", () => {
  if (originalUrl) URL.revokeObjectURL(originalUrl);
  if (resultUrl) URL.revokeObjectURL(resultUrl);
});

/**
 * Run this model in Node.js
 *
 * npm install openai
 */
const OpenAI = require('openai');

const client = new OpenAI({
    baseURL: "http://127.0.0.1:11434/v1",
    apiKey: "unused", // required for the API but not used
});

async function runChat() {
    const response = await client.chat.completions.create({
        messages: [
            {
                role: "system",
                content: "You are a creative writing assistant that helps users craft engaging stories and poems. Offer suggestions, refine ideas, and adapt to user preferences while maintaining creativity and clarity. Focus on collaboration and concise guidance.",
            },
            {
                role: "user",
                content: [
                    {
                        type: "text",
                        text: "Can you help me brainstorm a poem about resilience that uses nature metaphors?",
                    },
                ],
            },
        ],
        model: "qwen3:latest",
        max_tokens: 2048,
        temperature: 0.8,
        top_p: 0.1,
    });

    console.log(`[Model Response] ${response.choices[0].message.content}`);
}

runChat().catch(console.error); 