const express = require("express");
const cors = require("cors");
const axios = require("axios");
const multer = require("multer");
const fs = require("fs");
const pdfParse = require("pdf-parse");

require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// Multer setup
const upload = multer({
    dest: "uploads/"
});

// ------------------------------------
// FALLBACK SUMMARY FUNCTION
// ------------------------------------
function fallbackSummary(text) {

    const sentences = text.split(". ");

    return sentences.slice(0, 2).join(". ") + ".";
}

// ------------------------------------
// HOME ROUTE
// ------------------------------------
app.get("/", (req, res) => {

    res.send("AI Text Summarizer Backend Running");
});

// ------------------------------------
// TEXT SUMMARIZATION
// ------------------------------------
app.post("/summarize", async (req, res) => {

    try {

        let { text } = req.body;

        if (!text || text.trim() === "") {

            return res.json({
                summary: "Please enter some text."
            });
        }

        // limit text
        text = text.substring(0, 800);

        try {

            // HuggingFace API
            const response = await axios.post(
                "https://api-inference.huggingface.co/models/sshleifer/distilbart-cnn-12-6",
                {
                    inputs: text
                },
                {
                    headers: {
                        Authorization: `Bearer ${process.env.HF_API_KEY}`,
                        "Content-Type": "application/json"
                    }
                }
            );

            // API success
            if (Array.isArray(response.data)) {

                return res.json({
                    summary: response.data[0].summary_text
                });
            }

        } catch (apiError) {

            console.log("API failed. Using fallback...");
        }

        // fallback
        return res.json({
            summary:
                fallbackSummary(text) +
                "\n\n(Note: Fallback summary)"
        });

    } catch (error) {

        console.log(error);

        return res.json({
            summary: "Unexpected error occurred."
        });
    }
});

// ------------------------------------
// PDF UPLOAD + SUMMARY
// ------------------------------------
app.post(
    "/upload-pdf",
    upload.single("file"),
    async (req, res) => {

        try {

            const filePath = req.file.path;

            // read pdf
            const dataBuffer = fs.readFileSync(filePath);

            // extract text
            const pdfData = await pdfParse(dataBuffer);

            let text = pdfData.text;

            if (!text || text.trim() === "") {

                fs.unlinkSync(filePath);

                return res.json({
                    summary: "No readable text found."
                });
            }

            // limit text
            text = text.substring(0, 800);

            // remove uploaded file
            fs.unlinkSync(filePath);

            // summarize
            const summary = fallbackSummary(text);

            return res.json({
                summary: summary
            });

        } catch (error) {

            console.log(error);

            return res.json({
                summary: "Error processing PDF."
            });
        }
    }
);

// ------------------------------------
// RAILWAY PORT FIX
// ------------------------------------
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {

    console.log(`Server running on port ${PORT}`);
});