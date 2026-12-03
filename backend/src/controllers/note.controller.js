import NoteDocument from '../models/NoteDocument.js';
import { logUserActivity } from '../utils/activity.js';

// @desc    Get user notes and documents
// @route   GET /api/notes
export const getNotes = async (req, res, next) => {
  try {
    const { category, type, search, pinned } = req.query;
    const query = { user_id: req.user.id };

    if (category && category !== 'All') {
      query.category = category;
    }
    if (type && type !== 'All') {
      query.type = type;
    }
    if (pinned === 'true') {
      query.is_pinned = true;
    }
    if (search && search.trim()) {
      query.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { content: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const notes = await NoteDocument.find(query).sort({ is_pinned: -1, updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: notes.length,
      notes,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new note or document
// @route   POST /api/notes
export const createNote = async (req, res, next) => {
  try {
    const { title, type, category, content, is_pinned, tags } = req.body;
    const userId = req.user.id;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Note title is required' });
    }

    const note = await NoteDocument.create({
      user_id: userId,
      title,
      type: type || 'note',
      category: category || 'General',
      content: content || '',
      is_pinned: is_pinned || false,
      tags: tags || [],
    });

    await logUserActivity(userId, 'note', `Created note: ${note.title}`);

    res.status(201).json({
      success: true,
      note,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single note
// @route   GET /api/notes/:id
export const getNoteById = async (req, res, next) => {
  try {
    const note = await NoteDocument.findOne({
      _id: req.params.id,
      user_id: req.user.id,
    });

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    res.status(200).json({
      success: true,
      note,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update note
// @route   PUT /api/notes/:id
export const updateNote = async (req, res, next) => {
  try {
    let note = await NoteDocument.findOne({
      _id: req.params.id,
      user_id: req.user.id,
    });

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    const { title, type, category, content, is_pinned, tags } = req.body;

    if (title !== undefined) note.title = title;
    if (type !== undefined) note.type = type;
    if (category !== undefined) note.category = category;
    if (content !== undefined) note.content = content;
    if (is_pinned !== undefined) note.is_pinned = is_pinned;
    if (tags !== undefined) note.tags = tags;

    await note.save();

    res.status(200).json({
      success: true,
      note,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete note
// @route   DELETE /api/notes/:id
export const deleteNote = async (req, res, next) => {
  try {
    const note = await NoteDocument.findOneAndDelete({
      _id: req.params.id,
      user_id: req.user.id,
    });

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Note deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
