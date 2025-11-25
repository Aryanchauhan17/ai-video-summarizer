import { Innertube } from "youtubei.js";
import Groq from "groq-sdk";
import userModel from "../models/userModel.js";

const client = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});


function estimateTokens(text) {
  return Math.ceil(text.length / 4);
}


function chunkTranscript(text, maxTokens = 6000) {
  const estimatedTokens = estimateTokens(text);
  
  if (estimatedTokens <= maxTokens) {
    return [text];
  }
  

  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  const chunks = [];
  let currentChunk = "";
  
  for (const sentence of sentences) {
    if (estimateTokens(currentChunk + sentence) > maxTokens) {
      if (currentChunk) chunks.push(currentChunk.trim());
      currentChunk = sentence;
    } else {
      currentChunk += sentence;
    }
  }
  
  if (currentChunk) chunks.push(currentChunk.trim());
  return chunks;
}


async function summarizeWithGroq(text, isChunk = false) {
  const systemPrompt = isChunk
    ? "You are a helpful assistant that summarizes parts of video transcripts. Be concise and focus on key points."
    : "You are a helpful assistant that creates clear, concise summaries of YouTube videos. Include main topics, key points, and important takeaways. Format with bullet points if appropriate.";

  const response = await client.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      {
        role: "system",
        content: systemPrompt,
      },
      {
        role: "user",
        content: isChunk
          ? `Summarize this part of a video transcript:\n\n${text}`
          : `Summarize this YouTube video transcript:\n\n${text}`,
      },
    ],
    temperature: 0.3,
    max_tokens: 1500,
  });

  return response.choices[0]?.message?.content || "";
}


async function getYouTubeTranscript(videoId) {
  try {
    const youtube = await Innertube.create();
    const info = await youtube.getInfo(videoId);
    
    
    const transcriptData = await info.getTranscript();
    
    if (!transcriptData || !transcriptData.transcript) {
      throw new Error("No transcript available");
    }
    
    
    const segments = transcriptData.transcript.content.body.initial_segments;
    const transcriptText = segments
      .map(segment => {
        if (segment.snippet && segment.snippet.runs) {
          return segment.snippet.runs.map(run => run.text).join('');
        }
        return '';
      })
      .filter(text => text.length > 0)
      .join(' ');
    
    return transcriptText;
  } catch (error) {
    console.error("Transcript fetch error:", error);
    throw error;
  }
}

export const videoSummaryController = async (req, res) => {
  try {
    const userId = req.user.id;
    const { videoUrl } = req.body;

    if (!videoUrl)
      return res.json({ success: false, message: "Video URL missing" });

    const user = await userModel.findById(userId);
    if (!user)
      return res.json({ success: false, message: "User not found" });

    if (user.creditBalance <= 0) {
      return res.json({
        success: false,
        message: "No credits left",
      });
    }

    // Extract videoID
    const videoId = videoUrl.includes("v=")
      ? videoUrl.split("v=")[1].split("&")[0]
      : videoUrl.split("/").pop().split("?")[0];

    console.log("Video ID:", videoId);

    let transcriptText = "";

    try {
      transcriptText = await getYouTubeTranscript(videoId);
      
      console.log("Transcript text length:", transcriptText.length);
      console.log("First 200 chars:", transcriptText.substring(0, 200));
      
    } catch (err) {
      console.error("Transcript fetch error:", err.message);
      return res.json({
        success: false,
        message: "This video has no captions or is unavailable. Cannot summarize.",
      });
    }

    if (transcriptText.length < 50) {
      return res.json({
        success: false,
        message: `Transcript too short to summarize. Length: ${transcriptText.length} chars`,
      });
    }

    let summary = "";

    try {
      const chunks = chunkTranscript(transcriptText, 6000);
      console.log(`Processing ${chunks.length} chunk(s)...`);
      
      if (chunks.length === 1) {
        
        summary = await summarizeWithGroq(chunks[0], false);
      } else {
        
        console.log(`Long video: Processing ${chunks.length} chunks...`);
        
        const chunkSummaries = [];
        for (let i = 0; i < chunks.length; i++) {
          console.log(`Processing chunk ${i + 1}/${chunks.length}...`);
          const chunkSummary = await summarizeWithGroq(chunks[i], true);
          chunkSummaries.push(chunkSummary);
        }
        
        
        const combinedText = chunkSummaries.join("\n\n");
        summary = await summarizeWithGroq(
          `Here are summaries of different parts of a video. Create a cohesive overall summary:\n\n${combinedText}`,
          false
        );
      }
    } catch (groqError) {
      console.error("Groq API Error details:");
      console.error("Error message:", groqError.message);
      console.error("Error status:", groqError.status);
      console.error("Error code:", groqError.error?.error?.code);
      console.error("Full error:", groqError);
      
      
      if (groqError.status === 429 || groqError.error?.error?.code === 'rate_limit_exceeded') {
        return res.json({
          success: false,
          message: "Groq API rate limit exceeded. Please try again later or upgrade your plan.",
        });
      }
      
      return res.json({
        success: false,
        message: `Failed to generate summary: ${groqError.message}`,
      });
    }

    if (!summary || summary.trim().length < 20) {
      return res.json({
        success: false,
        message: "Summary could not be generated properly.",
      });
    }

    console.log("Summary generated successfully!");


    await userModel.findByIdAndUpdate(userId, {
      creditBalance: user.creditBalance - 1,
    });

    return res.json({
      success: true,
      summary,
      creditBalance: user.creditBalance - 1,
    });
    
  } catch (error) {
    console.log("BACKEND SUMMARY ERROR");
    console.error("Error message:", error.message);
    console.error("Error stack:", error.stack);
    console.error("Full error:", error);
    console.log("END ERROR");
    
    return res.json({ 
      success: false, 
      message: error.message || "Server error occurred" 
    });
  }
};