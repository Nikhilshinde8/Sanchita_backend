const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const sql = require('mssql');
const multer = require('multer');
const fs = require('fs');
const axios = require('axios');
const pdf = require('pdf-parse');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const upload = multer({ dest: 'uploads/' });

const config = {
    server: process.env.DB_SERVER || 'localhost',
    database: process.env.DB_DATABASE || 'Sanchita',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    options: {
        trustServerCertificate: true,
        encrypt: false,
        enableArithAbort: true
    }
};

console.log('Server starting...');
console.log('DB Config:', {
    server: config.server,
    database: config.database,
    user: config.user
});

// Test connection
app.get('/api/test', async (req, res) => {
    try {
        const pool = await sql.connect(config);
        const result = await pool.request().query('SELECT GETDATE() as [time], DB_NAME() as [db], SYSTEM_USER as [current_user]');
        res.json({ success: true, data: result.recordset[0] });
    } catch (err) {
        console.error('Test Error:', err);
        res.status(500).json({ error: err.message });
    }
});

// Save record (Insert or Update)
app.post('/api/save-record', async (req, res) => {
    try {
        const pool = await sql.connect(config);
        
        // Check if id exists for update
        if (req.body.id) {
            // Update existing record
            const result = await pool.request()
                .input('id', sql.Int, req.body.id)
                .input('INV_NO', sql.VarChar, req.body.INV_NO)
                .input('INV_DATE', sql.Date, req.body.INV_DATE)
                .input('SHIPPING_BILL_NO', sql.VarChar, req.body.SHIPPING_BILL_NO)
                .input('SB_DATE', sql.Date, req.body.SB_DATE)
                .input('NO_OF_CARTONS', sql.Int, req.body.NO_OF_CARTONS)
                .input('NT_WT', sql.Decimal(18,2), req.body.NT_WT)
                .input('GR_WT', sql.Decimal(18,2), req.body.GR_WT)
                .input('PORT_OF_LOADING', sql.VarChar, req.body.PORT_OF_LOADING)
                .input('PORT_OF_DISCHARGE', sql.VarChar, req.body.PORT_OF_DISCHARGE)
                .input('COUNTRY_OF_DISCHARGE', sql.VarChar, req.body.COUNTRY_OF_DISCHARGE)
                .input('DESCRIPTION', sql.VarChar(4000), req.body.DESCRIPTION)
                .input('HSN_CODE', sql.VarChar, req.body.HSN_CODE)
                .input('FOB_VALUE_RS', sql.Decimal(18,2), req.body.FOB_VALUE_RS)
                .input('FOB_VALUE_USD', sql.Decimal(18,2), req.body.FOB_VALUE_USD)
                .input('INV_AMT_USD', sql.Decimal(18,2), req.body.INV_AMT_USD)
                .input('RODTEP_AMT', sql.Decimal(18,2), req.body.RODTEP_AMT)
                .input('DRAWBACK_AMT', sql.Decimal(18,2), req.body.DRAWBACK_AMT)
                .input('CONTAINER_NO', sql.VarChar, req.body.CONTAINER_NO)
                .input('LEO_NO', sql.VarChar, req.body.LEO_NO)
                .input('LEO_DATE', sql.Date, req.body.LEO_DATE)
                .input('FREIGHT_USD', sql.Decimal(18,2), req.body.FREIGHT_USD)
                .input('EXCHANGE_RATE', sql.Decimal(18,2), req.body.EXCHANGE_RATE)
                .query(`
                    UPDATE shipping_bill SET 
                        INV_NO = @INV_NO,
                        INV_DATE = @INV_DATE,
                        SHIPPING_BILL_NO = @SHIPPING_BILL_NO,
                        SB_DATE = @SB_DATE,
                        NO_OF_CARTONS = @NO_OF_CARTONS,
                        NT_WT = @NT_WT,
                        GR_WT = @GR_WT,
                        PORT_OF_LOADING = @PORT_OF_LOADING,
                        PORT_OF_DISCHARGE = @PORT_OF_DISCHARGE,
                        COUNTRY_OF_DISCHARGE = @COUNTRY_OF_DISCHARGE,
                        DESCRIPTION = @DESCRIPTION,
                        HSN_CODE = @HSN_CODE,
                        FOB_VALUE_RS = @FOB_VALUE_RS,
                        FOB_VALUE_USD = @FOB_VALUE_USD,
                        INV_AMT_USD = @INV_AMT_USD,
                        RODTEP_AMT = @RODTEP_AMT,
                        DRAWBACK_AMT = @DRAWBACK_AMT,
                        CONTAINER_NO = @CONTAINER_NO,
                        LEO_NO = @LEO_NO,
                        LEO_DATE = @LEO_DATE,
                        FREIGHT_USD = @FREIGHT_USD,
                        EXCHANGE_RATE = @EXCHANGE_RATE
                    WHERE id = @id
                `);
            res.json({ success: true, id: req.body.id });
        } else {
            // Insert new record
            const result = await pool.request()
                .input('INV_NO', sql.VarChar, req.body.INV_NO)
                .input('INV_DATE', sql.Date, req.body.INV_DATE)
                .input('SHIPPING_BILL_NO', sql.VarChar, req.body.SHIPPING_BILL_NO)
                .input('SB_DATE', sql.Date, req.body.SB_DATE)
                .input('NO_OF_CARTONS', sql.Int, req.body.NO_OF_CARTONS)
                .input('NT_WT', sql.Decimal(18,2), req.body.NT_WT)
                .input('GR_WT', sql.Decimal(18,2), req.body.GR_WT)
                .input('PORT_OF_LOADING', sql.VarChar, req.body.PORT_OF_LOADING)
                .input('PORT_OF_DISCHARGE', sql.VarChar, req.body.PORT_OF_DISCHARGE)
                .input('COUNTRY_OF_DISCHARGE', sql.VarChar, req.body.COUNTRY_OF_DISCHARGE)
                .input('DESCRIPTION', sql.VarChar(4000), req.body.DESCRIPTION)
                .input('HSN_CODE', sql.VarChar, req.body.HSN_CODE)
                .input('FOB_VALUE_RS', sql.Decimal(18,2), req.body.FOB_VALUE_RS)
                .input('FOB_VALUE_USD', sql.Decimal(18,2), req.body.FOB_VALUE_USD)
                .input('INV_AMT_USD', sql.Decimal(18,2), req.body.INV_AMT_USD)
                .input('RODTEP_AMT', sql.Decimal(18,2), req.body.RODTEP_AMT)
                .input('DRAWBACK_AMT', sql.Decimal(18,2), req.body.DRAWBACK_AMT)
                .input('CONTAINER_NO', sql.VarChar, req.body.CONTAINER_NO)
                .input('LEO_NO', sql.VarChar, req.body.LEO_NO)
                .input('LEO_DATE', sql.Date, req.body.LEO_DATE)
                .input('FREIGHT_USD', sql.Decimal(18,2), req.body.FREIGHT_USD)
                .input('EXCHANGE_RATE', sql.Decimal(18,2), req.body.EXCHANGE_RATE)
                .query(`INSERT INTO shipping_bill (INV_NO, INV_DATE, SHIPPING_BILL_NO, SB_DATE, NO_OF_CARTONS, NT_WT, GR_WT, PORT_OF_LOADING, PORT_OF_DISCHARGE, COUNTRY_OF_DISCHARGE, DESCRIPTION, HSN_CODE, FOB_VALUE_RS, FOB_VALUE_USD, INV_AMT_USD, RODTEP_AMT, DRAWBACK_AMT, CONTAINER_NO, LEO_NO, LEO_DATE, FREIGHT_USD, EXCHANGE_RATE) VALUES (@INV_NO, @INV_DATE, @SHIPPING_BILL_NO, @SB_DATE, @NO_OF_CARTONS, @NT_WT, @GR_WT, @PORT_OF_LOADING, @PORT_OF_DISCHARGE, @COUNTRY_OF_DISCHARGE, @DESCRIPTION, @HSN_CODE, @FOB_VALUE_RS, @FOB_VALUE_USD, @INV_AMT_USD, @RODTEP_AMT, @DRAWBACK_AMT, @CONTAINER_NO, @LEO_NO, @LEO_DATE, @FREIGHT_USD, @EXCHANGE_RATE); SELECT SCOPE_IDENTITY() AS id;`);
            
            res.json({ success: true, id: result.recordset[0].id });
        }
    } catch (err) {
        console.error('Save Error:', err);
        res.status(500).json({ error: err.message });
    }
});

// Get records with pagination
app.post('/api/get-records', async (req, res) => {
    try {
        const { page = 1, pageSize = 20 } = req.body;
        const offset = (page - 1) * pageSize;
        const pool = await sql.connect(config);
        const countResult = await pool.request().query('SELECT COUNT(*) as total FROM shipping_bill');
        const result = await pool.request()
            .input('offset', sql.Int, offset)
            .input('pageSize', sql.Int, pageSize)
            .query(`SELECT * FROM shipping_bill ORDER BY id DESC OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY`);
        
        res.json({ data: result.recordset, total: countResult.recordset[0].total, page, pageSize });
    } catch (err) {
        console.error('Get Error:', err);
        res.status(500).json({ error: err.message });
    }
});

// Get filtered records with pagination
app.post('/api/get-filtered-records', async (req, res) => {
    try {
        const { 
            page = 1, 
            pageSize = 20, 
            invDateFrom, 
            invDateTo, 
            amountMin, 
            amountMax, 
            portOfLoading, 
            country, 
            search 
        } = req.body;
        
        const offset = (page - 1) * pageSize;
        const pool = await sql.connect(config);
        
        let whereClause = 'WHERE 1=1';
        const params = [];
        
        if (invDateFrom) {
            whereClause += ` AND INV_DATE >= @invDateFrom`;
            params.push({ name: 'invDateFrom', value: invDateFrom });
        }
        if (invDateTo) {
            whereClause += ` AND INV_DATE <= @invDateTo`;
            params.push({ name: 'invDateTo', value: invDateTo });
        }
        if (amountMin !== null && amountMin !== undefined && amountMin !== '') {
            whereClause += ` AND FOB_VALUE_RS >= @amountMin`;
            params.push({ name: 'amountMin', value: parseFloat(amountMin) });
        }
        if (amountMax !== null && amountMax !== undefined && amountMax !== '') {
            whereClause += ` AND FOB_VALUE_RS <= @amountMax`;
            params.push({ name: 'amountMax', value: parseFloat(amountMax) });
        }
        if (portOfLoading && portOfLoading.trim()) {
            whereClause += ` AND PORT_OF_LOADING LIKE @portOfLoading`;
            params.push({ name: 'portOfLoading', value: `%${portOfLoading}%` });
        }
        if (country && country.trim()) {
            whereClause += ` AND COUNTRY_OF_DISCHARGE LIKE @country`;
            params.push({ name: 'country', value: `%${country}%` });
        }
        if (search && search.trim()) {
            whereClause += ` AND (INV_NO LIKE @search OR SHIPPING_BILL_NO LIKE @search)`;
            params.push({ name: 'search', value: `%${search}%` });
        }
        
        // Count query
        let countQuery = `SELECT COUNT(*) as total FROM shipping_bill ${whereClause}`;
        const countRequest = pool.request();
        params.forEach(p => countRequest.input(p.name, p.value));
        const countResult = await countRequest.query(countQuery);
        const total = countResult.recordset[0].total;
        
        // Data query
        let dataQuery = `SELECT * FROM shipping_bill ${whereClause} ORDER BY id DESC OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY`;
        const dataRequest = pool.request();
        params.forEach(p => dataRequest.input(p.name, p.value));
        dataRequest.input('offset', sql.Int, offset);
        dataRequest.input('pageSize', sql.Int, pageSize);
        const result = await dataRequest.query(dataQuery);
        
        res.json({ data: result.recordset, total, page, pageSize });
    } catch (err) {
        console.error('Filter Error:', err);
        res.status(500).json({ error: err.message });
    }
});

// Delete record
app.delete('/api/delete-record/:id', async (req, res) => {
    try {
        const pool = await sql.connect(config);
        await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('DELETE FROM shipping_bill WHERE id = @id');
        res.json({ success: true });
    } catch (err) {
        console.error('Delete Error:', err);
        res.status(500).json({ error: err.message });
    }
});

// PDF Scan with Claude API
app.post('/api/scan-pdf', upload.single('pdf'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No PDF file uploaded' });
        }

        const pdfBuffer = fs.readFileSync(req.file.path);
        let pdfText = '';
        
        try {
            const pdfData = await pdf(pdfBuffer);
            pdfText = pdfData.text;
            console.log('✅ PDF Text length:', pdfText.length);
        } catch (pdfErr) {
            console.error('❌ PDF Parse Error:', pdfErr);
            fs.unlinkSync(req.file.path);
            return res.status(500).json({ error: 'Failed to parse PDF: ' + pdfErr.message });
        }

        if (!process.env.CLAUDE_API_KEY || process.env.CLAUDE_API_KEY === 'your-claude-api-key-here') {
            console.log('⚠️ No API key, returning mock data');
            fs.unlinkSync(req.file.path);
            return res.json({
                INV_NO: "INV-2026-001", INV_DATE: "2026-03-15", SHIPPING_BILL_NO: "SB1234567",
                SB_DATE: "2026-03-16", NO_OF_CARTONS: 25, NT_WT: 1200.50, GR_WT: 1300.75,
                PORT_OF_LOADING: "Nhava Sheva", PORT_OF_DISCHARGE: "Dubai", COUNTRY_OF_DISCHARGE: "UAE",
                DESCRIPTION: "Cotton T-Shirts", HSN_CODE: "61091000", FOB_VALUE_RS: 850000,
                FOB_VALUE_USD: 10200, INV_AMT_USD: 10500, RODTEP_AMT: 5000, DRAWBACK_AMT: 7500,
                CONTAINER_NO: "MSKU1234567", LEO_NO: "LEO789456", LEO_DATE: "2026-03-17",
                FREIGHT_USD: 300, EXCHANGE_RATE: 83.25
            });
        }

        console.log('🤖 Calling Claude API for PDF scan...');
        
        const claudeResponse = await axios.post(
            'https://api.anthropic.com/v1/messages',
            {
                model: 'claude-sonnet-4-20250514',
                max_tokens: 4096,
                messages: [
                    {
                        role: 'user',
                        content: `Extract shipping bill details from this PDF text. Return ONLY valid JSON, no markdown, no explanation. Use these exact keys:

INV_NO (string), 
INV_DATE (date in YYYY-MM-DD format), 
SHIPPING_BILL_NO (string), 
SB_DATE (date in YYYY-MM-DD format), 
NO_OF_CARTONS (number), 
NT_WT (number), 
GR_WT (number), 
PORT_OF_LOADING (string), 
PORT_OF_DISCHARGE (string), 
COUNTRY_OF_DISCHARGE (string), 
DESCRIPTION (string), 
HSN_CODE (string), 
FOB_VALUE_RS (number), 
FOB_VALUE_USD (number), 
INV_AMT_USD (number), 
RODTEP_AMT (number), 
DRAWBACK_AMT (number), 
CONTAINER_NO (string), 
LEO_NO (string), 
LEO_DATE (date in YYYY-MM-DD format), 
FREIGHT_USD (number), 
EXCHANGE_RATE (number).

IMPORTANT: Look for dates in the PDF. Common formats: "28-APR-25", "28/04/2025", "28-Apr-2025". Convert all to YYYY-MM-DD.

If value not found, use null.

PDF Text:
${pdfText.substring(0, 15000)}`
                    }
                ]
            },
            {
                headers: {
                    'x-api-key': process.env.CLAUDE_API_KEY,
                    'anthropic-version': '2023-06-01',
                    'content-type': 'application/json'
                }
            }
        );

        let responseText = claudeResponse.data.content[0].text;
        responseText = responseText.replace(/```json\n?/gi, '').replace(/```\n?/g, '').trim();
        let extractedData = JSON.parse(responseText);
        
        fs.unlinkSync(req.file.path);
        res.json(extractedData);

    } catch (err) {
        console.error('❌ Scan Error:', err);
        if (req.file) fs.unlinkSync(req.file.path);
        res.status(500).json({ error: err.message });
    }
});

// Chatbot with Claude API
app.post('/api/chat', async (req, res) => {
    try {
        const { message } = req.body;
        const pool = await sql.connect(config);
        
        const records = await pool.request().query(`
            SELECT 
                id, INV_NO, INV_DATE, 
                SHIPPING_BILL_NO, SB_DATE,
                FOB_VALUE_RS, FOB_VALUE_USD,
                PORT_OF_LOADING, PORT_OF_DISCHARGE,
                COUNTRY_OF_DISCHARGE, DESCRIPTION
            FROM shipping_bill 
            ORDER BY id DESC
        `);
        
        const totalResult = await pool.request().query('SELECT SUM(FOB_VALUE_RS) as total, COUNT(*) as count FROM shipping_bill');
        const total = totalResult.recordset[0].total || 0;
        const count = totalResult.recordset[0].count || 0;
        
        let context = `Total Records: ${count}\nTotal FOB Value: ₹${total.toLocaleString()}\n\n`;
        context += `LIST OF ALL SHIPPING BILLS:\n================================\n\n`;
        
        records.recordset.forEach((r, i) => {
            const invDate = r.INV_DATE ? new Date(r.INV_DATE).toISOString().split('T')[0] : 'NOT AVAILABLE';
            const sbDate = r.SB_DATE ? new Date(r.SB_DATE).toISOString().split('T')[0] : 'NOT AVAILABLE';
            
            context += `Record ${i+1}:\n`;
            context += `  INVOICE NUMBER (INV_NO): ${r.INV_NO}\n`;
            context += `  INVOICE DATE (INV_DATE): ${invDate}\n`;
            context += `  SHIPPING BILL NUMBER: ${r.SHIPPING_BILL_NO}\n`;
            context += `  SHIPPING BILL DATE (SB_DATE): ${sbDate}\n`;
            context += `  FOB VALUE (₹): ${r.FOB_VALUE_RS.toLocaleString()}\n`;
            context += `  PORT: ${r.PORT_OF_LOADING} → ${r.PORT_OF_DISCHARGE}\n`;
            context += `  COUNTRY: ${r.COUNTRY_OF_DISCHARGE}\n\n`;
        });
        
        console.log('🤖 Calling Claude API for chat with', records.recordset.length, 'records');
        
        const claudeResponse = await axios.post(
            'https://api.anthropic.com/v1/messages',
            {
                model: 'claude-sonnet-4-20250514',
                max_tokens: 1024,
                messages: [
                    {
                        role: 'user',
                        content: `You are a shipping bill assistant. Answer based on this data:

${context}

IMPORTANT FIELD NAMES:
- INV_NO = Invoice Number
- INV_DATE = Invoice Date
- SHIPPING_BILL_NO = Shipping Bill Number  
- SB_DATE = Shipping Bill Date
- These are DIFFERENT fields. Do NOT confuse them.

User question: ${message}

FORMATTING RULES:
- Do NOT use markdown (no **bold**, no *italic*, no emojis)
- Use plain text only
- Use numbers and bullet points with simple dashes or numbers
- Keep it clean and simple

Answer concisely with plain text only.`
                    }
                ]
            },
            {
                headers: {
                    'x-api-key': process.env.CLAUDE_API_KEY,
                    'anthropic-version': '2023-06-01',
                    'content-type': 'application/json'
                }
            }
        );
        
        let responseText = claudeResponse.data.content[0].text;
        responseText = responseText.replace(/```json\n?/gi, '').replace(/```\n?/g, '').trim();
        res.json({ response: responseText });
        
    } catch (err) {
        console.error('Chat Error:', err);
        res.json({ response: "I'm having trouble connecting. Please try again." });
    }
});

app.get('/', (req, res) => {
    res.send('Server running. Use /api/test');
});

app.listen(PORT, () => {
    console.log(`🚀 Server on http://localhost:${PORT}`);
});