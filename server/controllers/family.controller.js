const members = require('../data/family.json'); // swap for a database layer later

const byId = new Map(members.map((m) => [m.id, m]));

exports.getAllMembers = (req, res) => {
  const { branch, generation } = req.query;
  let result = members;
  if (branch) result = result.filter((m) => m.branch.toLowerCase() === String(branch).toLowerCase());
  if (generation) result = result.filter((m) => m.generation === Number(generation));
  res.json({ count: result.length, data: result });
};

exports.searchMembers = (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  if (!q) return res.json({ count: 0, data: [] });
  const data = members.filter(
    (m) => m.fullName.toLowerCase().includes(q) || m.firstName.toLowerCase().includes(q) || m.branch.toLowerCase().includes(q),
  );
  return res.json({ count: data.length, data });
};

exports.getMemberById = (req, res) => {
  const member = byId.get(req.params.id);
  if (!member) return res.status(404).json({ error: 'Member not found' });
  const data = {
    ...member,
    parents: member.parentIds.map((id) => byId.get(id)).filter(Boolean),
    spouse: member.spouseId ? byId.get(member.spouseId) || null : null,
    children: members.filter((m) => m.parentIds.includes(member.id)),
  };
  return res.json({ data });
};
