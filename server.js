const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = process.env.PORT || 3000;

const validPriorities = ['Low', 'Medium', 'High', 'Urgent'];

let complaints = [
  {
    id: 'LNT-1001',
    customer: 'lmno',
    email: 'lmno@example.com',
    category: 'Product quality',
    priority: 'Medium',
    subject: 'Damaged component received',
    description: 'The delivered component has visible damage.',
    status: 'In Progress',
    createdAt: new Date().toISOString()
  },
  {
    id: 'LNT-1002',
    customer: 'xyz S',
    email: 'xyz@example.com',
    category: 'Delivery',
    priority: 'Medium',
    subject: 'Delivery status clarification',
    description: 'Requesting an update on the delivery schedule.',
    status: 'Resolved',
    createdAt: new Date().toISOString()
  }
];

const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript'
};

function send(res, status, data, type = 'application/json') {
  res.writeHead(status, {
    'content-type': `${type}; charset=utf-8`
  });

  res.end(type === 'application/json' ? JSON.stringify(data) : data);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';

    req.on('data', chunk => {
      raw += chunk;

      if (raw.length > 1e6) {
        reject(new Error('Request too large'));
      }
    });

    req.on('end', () => {
      try {
        resolve(JSON.parse(raw || '{}'));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });

    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (url.pathname === '/api/health' && req.method === 'GET') {
    return send(res, 200, {
      status: 'ok',
      service: 'Customer Complaint Portal'
    });
  }

  if (url.pathname === '/api/complaints' && req.method === 'GET') {
    return send(res, 200, complaints);
  }

  if (url.pathname === '/api/complaints' && req.method === 'POST') {
    let body;

    try {
      body = await readBody(req);
    } catch (error) {
      return send(res, 400, { message: error.message });
    }

    const {
      customer,
      email,
      category,
      priority,
      subject,
      description
    } = body;

    if (![customer, email, category, subject, description].every(
      value => typeof value === 'string' && value.trim()
    )) {
      return send(res, 400, {
        message: 'Please provide all required complaint details.'
      });
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      return send(res, 400, {
        message: 'Please provide a valid email address.'
      });
    }

    if (!validPriorities.includes(priority)) {
      return send(res, 400, {
        message: 'Please select a valid complaint priority.'
      });
    }

    const complaint = {
      id: `LNT-${1000 + complaints.length + 1}`,
      customer: customer.trim(),
      email: email.trim(),
      category: category.trim(),
      priority,
      subject: subject.trim(),
      description: description.trim(),
      status: 'Submitted',
      createdAt: new Date().toISOString()
    };

    complaints.unshift(complaint);

    return send(res, 201, complaint);
  }

  const match = url.pathname.match(/^\/api\/complaints\/([^/]+)$/);

  if (match && req.method === 'GET') {
    const complaint = complaints.find(
      item => item.id.toLowerCase() === decodeURIComponent(match[1]).toLowerCase()
    );

    return complaint
      ? send(res, 200, complaint)
      : send(res, 404, { message: 'Complaint not found.' });
  }

  const relativePath = url.pathname === '/'
    ? 'index.html'
    : url.pathname.slice(1);

  const filePath = path.resolve(__dirname, 'public', relativePath);

  if (!filePath.startsWith(path.resolve(__dirname, 'public') + path.sep)) {
    return send(res, 403, { message: 'Forbidden' });
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      return send(res, 404, 'Not found', 'text/plain');
    }

    send(
      res,
      200,
      content,
      mimeTypes[path.extname(filePath)] || 'application/octet-stream'
    );
  });
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Customer Complaint Portal running at http://localhost:${PORT}`);
  });
}

module.exports = { server };
