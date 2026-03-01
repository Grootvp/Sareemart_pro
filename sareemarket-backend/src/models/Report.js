const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
    reporter: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    reportedItem: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        refPath: 'itemType'
    },
    itemType: {
        type: String,
        required: true,
        enum: ['Product', 'Shop', 'Review', 'User']
    },
    reason: {
        type: String,
        required: true,
        enum: [
            'inappropriate_content',
            'fake_product',
            'spam',
            'harassment',
            'wrong_category',
            'counterfeit',
            'other'
        ]
    },
    description: {
        type: String,
        maxlength: 1000
    },
    evidence: [{
        url: String,
        type: String // image, video, link
    }],
    status: {
        type: String,
        enum: ['pending', 'investigating', 'resolved', 'rejected'],
        default: 'pending'
    },
    priority: {
        type: String,
        enum: ['high', 'medium', 'low'],
        default: 'medium'
    },
    assignedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    resolution: {
        action: String, // e.g., 'suspended_user', 'deleted_item', 'warning_sent'
        note: String,
        resolvedAt: Date,
        resolvedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }
    }
}, {
    timestamps: true
});

// Indexes for faster filtering and sorting
reportSchema.index({ status: 1 });
reportSchema.index({ priority: 1 });
reportSchema.index({ createdAt: -1 });
reportSchema.index({ itemType: 1 });

module.exports = mongoose.model('Report', reportSchema);
