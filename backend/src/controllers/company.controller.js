import Company from '../models/Company.js';

// @desc    Get all companies
// @route   GET /api/companies
export const getCompanies = async (req, res, next) => {
  try {
    const { search, industry } = req.query;
    const query = {};

    if (industry && industry !== 'All') {
      query.industry = industry;
    }
    if (search && search.trim()) {
      query.name = { $regex: search.trim(), $options: 'i' };
    }

    const companies = await Company.find(query).sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: companies.length,
      companies,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single company details
// @route   GET /api/companies/:id
export const getCompanyById = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company not found' });
    }

    res.status(200).json({
      success: true,
      company,
    });
  } catch (error) {
    next(error);
  }
};
