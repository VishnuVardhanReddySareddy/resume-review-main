// controllers/reviewController.js
const { Review, Resume, User } = require('../models');
const { Op } = require('sequelize');


/**
 * @desc    Get all reviews given by the current professional
 * @route   GET /api/reviews/given
 * @access  Professional
 */
exports.getGivenReviews = async (req, res) => {
  try {
    const professionalId = req.user.id;

    const reviews = await Review.findAll({
      where: { reviewerId: professionalId },
      include: [
        {
          model: Resume,
          attributes: ['id', 'fileName', 'userId'],
          include: [
            {
              model: User,
              attributes: ['id', 'name', 'email']
            }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(reviews);
  } catch (error) {
    console.error('Error fetching given reviews:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * @desc    Get all reviews received by the current user
 * @route   GET /api/reviews/received
 * @access  Authenticated users
 */
exports.getReceivedReviews = async (req, res) => {
  try {
    const userId = req.user.id;

    const reviews = await Review.findAll({
      include: [
        {
          model: Resume,
          where: { userId },
          attributes: ['id', 'fileName']
        },
        {
          model: User,
          as: 'Reviewer',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(reviews);
  } catch (error) {
    console.error('Error fetching received reviews:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * @desc    Update a review
 * @route   PUT /api/reviews/:id
 * @access  Professional (only the reviewer)
 */
exports.updateReview = async (req, res) => {
  try {
    const reviewId = req.params.id;
    const { comments, rating } = req.body;
    const professionalId = req.user.id;

    const review = await Review.findByPk(reviewId);
    
    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }
    
    // Verify the professional is the original reviewer
    if (review.reviewerId !== professionalId) {
      return res.status(403).json({ error: 'Not authorized to update this review' });
    }
    
    // Update review
    await review.update({
      comments: comments || review.comments,
      rating: rating || review.rating
    });
    
    res.json(review);
  } catch (error) {
    console.error('Error updating review:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * @desc    Delete a review
 * @route   DELETE /api/reviews/:id
 * @access  Professional (only the reviewer) or Admin
 */
exports.deleteReview = async (req, res) => {
  try {
    const reviewId = req.params.id;
    const userId = req.user.id;
    const role = req.user.role;

    const review = await Review.findByPk(reviewId);
    
    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }
    
    // Verify authorization
    if (review.reviewerId !== userId && role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this review' });
    }
    
    await review.destroy();
    
    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({ error: 'Server error' });
  }
};


////////////////////

exports.createReview = async (req, res) => {
  console.log("hey")
  console.log(req)
  try {
    console.log(req.body);
    const { resumeId, comments, rating } = req.body;
    const professionalId = req.user.id;

    // Validate input
    if (!resumeId || !comments || rating === undefined) {
      return res.status(400).json({ 
        error: 'Missing required fields: resumeId, comments, rating' 
      });
    }

    // Check if resume exists
    const resume = await Resume.findByPk(resumeId);
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    // Prevent reviewing own resume
    if (resume.userId === professionalId) {
      return res.status(403).json({ error: 'Cannot review your own resume' });
    }

    // Check for existing review
    const existingReview = await Review.findOne({
      where: {
        resumeId,
        reviewerId: professionalId
      }
    });

    if (existingReview) {
      return res.status(409).json({ error: 'You already reviewed this resume' });
    }

    // Create the review
    const review = await Review.create({
      resumeId,
      reviewerId: professionalId,
      comments,
      rating
    });

    // Update resume status
    await resume.update({ status: 'reviewed' });

    // Fetch full review data with associations
    const fullReview = await Review.findByPk(review.id, {
      include: [
        {
          model: User,
          as: 'Reviewer',
          attributes: ['id', 'name', 'email']
        },
        {
          model: Resume,
          attributes: ['id', 'fileName', 'userId']
        }
      ]
    });

    res.status(201).json(fullReview);
  } catch (error) {
    console.error('Error creating review:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getResumeReviews = async (req, res) => {
  try {
    const resumeId = req.params.id;

    const reviews = await Review.findAll({
      where: { resumeId },
      include: [
        {
          model: User,
          as: 'Reviewer',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(reviews);
  } catch (error) {
    console.error('Error fetching resume reviews:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// ... other review controller functions ...