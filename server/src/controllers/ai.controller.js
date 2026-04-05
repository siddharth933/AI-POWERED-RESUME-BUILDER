import * as aiService from '../services/ai.service.js';
import ChatHistory from '../models/ChatHistory.model.js';
import Resume from '../models/Resume.model.js';

export const chat = async (req, res, next) => {
  try {
    const { resumeId, message, sectionTargeted } = req.body;

    if (!resumeId || !message) {
      return res.status(400).json({ success: false, message: 'resumeId and message are required.' });
    }

    let chatHistory = await ChatHistory.findOne({
      resumeId,
      userId: req.user._id,
      agentType: 'interview',
    });

    if (!chatHistory) {
      chatHistory = await ChatHistory.create({
        resumeId,
        userId: req.user._id,
        agentType: 'interview',
        messages: [],
        metadata: { sectionTargeted: sectionTargeted || '' },
      });
    }

    chatHistory.messages.push({ role: 'user', content: message });

    const resume = await Resume.findById(resumeId);

    const result = await aiService.chatWithInterviewAgent({
      message,
      conversationHistory: chatHistory.messages.slice(-20),
      currentSections: resume?.sections || {},
      sectionTargeted: sectionTargeted || '',
      targetRole: resume?.targetRole || '',
      resumeId,
      jobDescription: resume?.jobDescription || '',
    });

    chatHistory.messages.push({ role: 'assistant', content: result.message });
    await chatHistory.save();

    return res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getChatHistory = async (req, res, next) => {
  try {
    const { resumeId } = req.params;

    const histories = await ChatHistory.find({
      resumeId,
      userId: req.user._id,
    }).sort({ updatedAt: -1 });

    return res.json({ success: true, data: histories });
  } catch (error) {
    next(error);
  }
};

export const atsScore = async (req, res) => {
  res.json({ success: true, message: "ATS Score working" });
};

export const review = async (req, res) => {
  res.json({ success: true, message: "Review working" });
};

export const matchJob = async (req, res) => {
  res.json({ success: true, message: "Match job working" });
};

export const skillGaps = async (req, res) => {
  res.json({ success: true, message: "Skill gaps working" });
};