require('dotenv').config();
const { supabase } = require('../config/supabase');

async function seed() {
    console.log('🌱 Starting database seed to Supabase...');

    try {
        // 1. Seed Markets
        const { data: existingMarkets } = await supabase.from('markets').select('id, name');
        if (!existingMarkets || existingMarkets.length === 0) {
            console.log('Inserting default markets...');
            const markets = [
                { name: 'Kigali Main Market', location: 'Gasabo' },
                { name: 'Muhanga Market', location: 'Muhanga' },
                { name: 'Musanze Market', location: 'Musanze' },
                { name: 'Huye Market', location: 'Huye' },
                { name: 'Rubavu Market', location: 'Rubavu' },
                { name: 'Nyabugogo Market', location: 'Nyarugenge' }
            ];
            const { error: mErr } = await supabase.from('markets').insert(markets);
            if (mErr) console.error('Error inserting markets:', mErr.message);
            else console.log(`✅ ${markets.length} markets seeded`);
        } else {
            console.log(`ℹ️ Markets table already has ${existingMarkets.length} records`);
        }

        // 2. Seed Crops
        const { data: existingCrops } = await supabase.from('crops').select('id, name');
        if (!existingCrops || existingCrops.length === 0) {
            console.log('Inserting default crops...');
            const crops = [
                { name: 'Maize' },
                { name: 'Beans' },
                { name: 'Cassava' },
                { name: 'Potatoes' },
                { name: 'Rice' },
                { name: 'Sorghum' },
                { name: 'Bananas' },
                { name: 'Tomatoes' }
            ];
            const { error: cErr } = await supabase.from('crops').insert(crops);
            if (cErr) console.error('Error inserting crops:', cErr.message);
            else console.log(`✅ ${crops.length} crops seeded`);
        } else {
            console.log(`ℹ️ Crops table already has ${existingCrops.length} records`);
        }

        // 3. Seed Sample Users if needed
        const { data: existingUsers } = await supabase.from('users').select('id, phone, role');
        const hasAgent = existingUsers && existingUsers.some(u => u.role === 'agent');
        const hasFarmer = existingUsers && existingUsers.some(u => u.role === 'farmer');

        if (!hasAgent) {
            console.log('Inserting default test agent...');
            await supabase.from('users').insert([{
                name: 'Agent John',
                phone: '0729362803',
                email: 'agent.john@ehahiro.rw',
                role: 'agent',
                location: 'Kigali'
            }]);
            console.log('✅ Default agent seeded');
        }

        if (!hasFarmer) {
            console.log('Inserting default test farmer...');
            await supabase.from('users').insert([{
                name: 'Test Farmer',
                phone: '0788870662',
                email: 'farmer@ehahiro.rw',
                role: 'farmer',
                location: 'Gasabo'
            }]);
            console.log('✅ Default farmer seeded');
        }

        // 4. Seed initial sample prices if none exist
        const { data: existingPrices } = await supabase.from('prices').select('id').limit(1);
        if (!existingPrices || existingPrices.length === 0) {
            const { data: crops } = await supabase.from('crops').select('id, name');
            const { data: markets } = await supabase.from('markets').select('id, name');
            const { data: agent } = await supabase.from('users').select('id').eq('role', 'agent').limit(1).maybeSingle();
            const { data: admin } = await supabase.from('users').select('id').eq('role', 'admin').limit(1).maybeSingle();
            
            const agentId = agent?.id || admin?.id || 1;

            if (crops && crops.length > 0 && markets && markets.length > 0) {
                console.log('Inserting initial sample prices...');
                const samplePrices = [
                    { crop_id: crops[0].id, market_id: markets[0].id, price: 450, agent_id: agentId, date: new Date().toISOString() },
                    { crop_id: crops[1].id, market_id: markets[0].id, price: 900, agent_id: agentId, date: new Date().toISOString() },
                    { crop_id: crops[0].id, market_id: markets[1].id, price: 430, agent_id: agentId, date: new Date().toISOString() },
                    { crop_id: crops[2].id, market_id: markets[0].id, price: 300, agent_id: agentId, date: new Date().toISOString() },
                    { crop_id: crops[3].id, market_id: markets[2].id, price: 380, agent_id: agentId, date: new Date().toISOString() }
                ];
                await supabase.from('prices').insert(samplePrices);
                console.log(`✅ ${samplePrices.length} sample prices seeded`);
            }
        }

        console.log('🎉 Database seeding completed successfully!');
    } catch (error) {
        console.error('❌ Seeding error:', error);
    }
}

if (require.main === module) {
    seed().then(() => process.exit(0));
}

module.exports = seed;
