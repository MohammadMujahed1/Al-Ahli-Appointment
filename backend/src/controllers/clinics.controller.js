// Clinic endpoints: the public list and the receptionist's management page
const { matchedData } = require('express-validator');

class ClinicsController {
  constructor({ clinicService }) {
    this.clinicService = clinicService;
  }

  // GET /clinics?search=&day=
  listActive = async (req, res) => {
    res.json({ clinics: await this.clinicService.listActive(matchedData(req)) });
  };

  // GET /clinics/:clinicId
  getActive = async (req, res) => {
    res.json({ clinic: await this.clinicService.getActive(matchedData(req).clinicId) });
  };

  // GET /admin/clinics
  listAll = async (req, res) => {
    res.json({ clinics: await this.clinicService.listAll() });
  };

  // POST /admin/clinics
  create = async (req, res) => {
    res.status(201).json({ clinic: await this.clinicService.create(matchedData(req)) });
  };

  // PUT /admin/clinics/:clinicId
  update = async (req, res) => {
    const { clinicId, ...clinic } = matchedData(req);
    res.json({ clinic: await this.clinicService.update(clinicId, clinic) });
  };

  // PATCH /admin/clinics/:clinicId/status
  setStatus = async (req, res) => {
    const { clinicId, isActive } = matchedData(req);
    res.json(await this.clinicService.setActive(clinicId, isActive));
  };

  // DELETE /admin/clinics/:clinicId
  remove = async (req, res) => {
    await this.clinicService.remove(matchedData(req).clinicId);
    res.status(204).end();
  };
}

module.exports = ClinicsController;
