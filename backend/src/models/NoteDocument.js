import mongoose from 'mongoose';

const noteDocumentSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['note', 'document', 'cheat_sheet'],
      default: 'note',
    },
    category: {
      type: String,
      enum: ['DSA', 'SQL', 'Aptitude', 'DBMS', 'OS', 'CN', 'Interview', 'Company Prep', 'Resume', 'General'],
      default: 'General',
    },
    content: {
      type: String,
      default: '',
    },
    file_url: {
      type: String,
      default: '',
    },
    file_name: {
      type: String,
      default: '',
    },
    file_size: {
      type: Number,
      default: 0,
    },
    file_type: {
      type: String,
      default: '',
    },
    is_pinned: {
      type: Boolean,
      default: false,
    },
    tags: [String],
  },
  {
    timestamps: true,
  }
);

const NoteDocument = mongoose.model('NoteDocument', noteDocumentSchema);
export default NoteDocument;
