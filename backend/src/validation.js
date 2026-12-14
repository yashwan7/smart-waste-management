import { PRIORITIES, STATUSES, WASTE_CATEGORIES } from './constants.js';

function isNonEmptyString(val) {
  return typeof val === 'string' && val.trim().length > 0;
}

/**
 * Validate payload for creating a new waste report.
 * Returns { valid, errors, data }.
 */
export function validateCreateReport(body = {}) {
  const errors = {};

  if (!isNonEmptyString(body.reporter_name)) {
    errors.reporter_name = 'Reporter name is required.';
  } else if (body.reporter_name.trim().length > 100) {
    errors.reporter_name = 'Reporter name must be 100 characters or fewer.';
  }

  if (!isNonEmptyString(body.title)) {
    errors.title = 'Waste issue title is required.';
  } else if (body.title.trim().length < 3 || body.title.trim().length > 160) {
    errors.title = 'Title must be between 3 and 160 characters.';
  }

  if (!isNonEmptyString(body.category) || !WASTE_CATEGORIES.includes(body.category.trim())) {
    errors.category = `Category must be one of: ${WASTE_CATEGORIES.join(', ')}.`;
  }

  if (!isNonEmptyString(body.location)) {
    errors.location = 'Location or area is required.';
  } else if (body.location.trim().length > 160) {
    errors.location = 'Location must be 160 characters or fewer.';
  }

  if (!isNonEmptyString(body.description)) {
    errors.description = 'Detailed description is required.';
  } else if (body.description.trim().length < 10 || body.description.trim().length > 2000) {
    errors.description = 'Description must be between 10 and 2000 characters.';
  }

  const priority = isNonEmptyString(body.priority) ? body.priority.trim() : 'Medium';
  if (!PRIORITIES.includes(priority)) {
    errors.priority = `Priority must be one of: ${PRIORITIES.join(', ')}.`;
  }

  let submittedAt = new Date().toISOString();
  if (isNonEmptyString(body.submitted_at)) {
    const parsed = new Date(body.submitted_at.trim());
    if (Number.isNaN(parsed.getTime())) {
      errors.submitted_at = 'Submission date must be a valid date.';
    } else {
      submittedAt = parsed.toISOString();
    }
  }

  const valid = Object.keys(errors).length === 0;
  return {
    valid,
    errors,
    data: valid
      ? {
          reporter_name: body.reporter_name.trim(),
          title: body.title.trim(),
          category: body.category.trim(),
          location: body.location.trim(),
          description: body.description.trim(),
          priority,
          submitted_at: submittedAt,
        }
      : null,
  };
}

/**
 * Validate payload for updating an existing waste report (PATCH).
 * Returns { valid, errors, data }.
 */
export function validateUpdateReport(body = {}) {
  const errors = {};
  const data = {};

  if (body.title !== undefined) {
    if (!isNonEmptyString(body.title) || body.title.trim().length < 3 || body.title.trim().length > 160) {
      errors.title = 'Title must be between 3 and 160 characters.';
    } else {
      data.title = body.title.trim();
    }
  }

  if (body.reporter_name !== undefined) {
    if (!isNonEmptyString(body.reporter_name) || body.reporter_name.trim().length > 100) {
      errors.reporter_name = 'Reporter name must be 1-100 characters.';
    } else {
      data.reporter_name = body.reporter_name.trim();
    }
  }

  if (body.category !== undefined) {
    if (!isNonEmptyString(body.category) || !WASTE_CATEGORIES.includes(body.category.trim())) {
      errors.category = `Category must be one of: ${WASTE_CATEGORIES.join(', ')}.`;
    } else {
      data.category = body.category.trim();
    }
  }

  if (body.location !== undefined) {
    if (!isNonEmptyString(body.location) || body.location.trim().length > 160) {
      errors.location = 'Location must be 1-160 characters.';
    } else {
      data.location = body.location.trim();
    }
  }

  if (body.description !== undefined) {
    if (!isNonEmptyString(body.description) || body.description.trim().length < 10 || body.description.trim().length > 2000) {
      errors.description = 'Description must be between 10 and 2000 characters.';
    } else {
      data.description = body.description.trim();
    }
  }

  if (body.priority !== undefined) {
    if (!isNonEmptyString(body.priority) || !PRIORITIES.includes(body.priority.trim())) {
      errors.priority = `Priority must be one of: ${PRIORITIES.join(', ')}.`;
    } else {
      data.priority = body.priority.trim();
    }
  }

  if (body.status !== undefined) {
    if (!isNonEmptyString(body.status) || !STATUSES.includes(body.status.trim())) {
      errors.status = `Status must be one of: ${STATUSES.join(', ')}.`;
    } else {
      data.status = body.status.trim();
    }
  }

  if (body.resolution_notes !== undefined) {
    if (typeof body.resolution_notes !== 'string' || body.resolution_notes.length > 2000) {
      errors.resolution_notes = 'Resolution notes must be a string up to 2000 characters.';
    } else {
      data.resolution_notes = body.resolution_notes.trim();
    }
  }

  if (Object.keys(errors).length === 0 && Object.keys(data).length === 0) {
    errors.payload = 'At least one valid updatable field must be provided.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    data,
  };
}
