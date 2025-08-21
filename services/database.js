const { supabase, supabaseAdmin } = require('../config/supabase');
const bcrypt = require('bcryptjs');

class DatabaseService {
    // User     async getUserById(userId) {
    async createUser(userData) {
        try {
            const { id, username, email, role = 'user', company_name, email_verified = false } = userData;
            
            // Use admin client to bypass RLS for user creation
            const { data, error } = await supabaseAdmin
                .from('users')
                .insert([{
                    id, // Use the Supabase Auth user ID
                    username,
                    email,
                    role,
                    company_name,
                    email_verified,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                }])
                .select()
                .single();
            
            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error creating user:', error);
            throw error;
        }
    }

    async getUserByUsername(username) {
        try {
            // Use admin client to bypass RLS for authentication
            const { data, error } = await supabaseAdmin
                .from('users')
                .select('*')
                .eq('username', username)
                .single();
            
            if (error && error.code !== 'PGRST116') throw error;
            return data;
        } catch (error) {
            console.error('Error getting user:', error);
            throw error;
        }
    }

    async getUserByEmail(email) {
        try {
            // Use admin client to bypass RLS for user lookup
            const { data, error } = await supabaseAdmin
                .from('users')
                .select('*')
                .eq('email', email)
                .single();
            
            if (error && error.code !== 'PGRST116') throw error;
            return data;
        } catch (error) {
            console.error('Error getting user by email:', error);
            throw error;
        }
    }

    async getUserByVerificationToken(token) {
        try {
            // Use admin client to bypass RLS for token lookup
            const { data, error } = await supabaseAdmin
                .from('users')
                .select('*')
                .eq('verification_token', token)
                .single();
            
            if (error && error.code !== 'PGRST116') throw error;
            return data;
        } catch (error) {
            console.error('Error getting user by verification token:', error);
            throw error;
        }
    }

    async verifyUserEmail(userId) {
        try {
            const { data, error } = await supabaseAdmin
                .from('users')
                .update({
                    email_verified: true,
                    verification_token: null,
                    verification_expires: null,
                    updated_at: new Date().toISOString()
                })
                .eq('id', userId)
                .select()
                .single();
            
            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error verifying user email:', error);
            throw error;
        }
    }

    async updateVerificationToken(userId, token, expires) {
        try {
            const { data, error } = await supabaseAdmin
                .from('users')
                .update({
                    verification_token: token,
                    verification_expires: expires,
                    updated_at: new Date().toISOString()
                })
                .eq('id', userId)
                .select()
                .single();
            
            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error updating verification token:', error);
            throw error;
        }
    }

    async getUserById(userId) {
        try {
            // Use admin client to bypass RLS for user lookup
            const { data, error } = await supabaseAdmin
                .from('users')
                .select('*')
                .eq('id', userId)
                .single();
            
            if (error && error.code !== 'PGRST116') throw error;
            return data;
        } catch (error) {
            console.error('Error getting user by ID:', error);
            throw error;
        }
    }

    async verifyPassword(plainPassword, hashedPassword) {
        console.log('🔍 Verifying password...');
        console.log('Plain password length:', plainPassword.length);
        console.log('Hashed password preview:', hashedPassword ? hashedPassword.substring(0, 20) + '...' : 'null');
        const result = await bcrypt.compare(plainPassword, hashedPassword);
        console.log('🔑 Password verification result:', result);
        return result;
    }

    async deleteUserByUsername(username) {
        try {
            const { error } = await supabaseAdmin
                .from('users')
                .delete()
                .eq('username', username);
            
            if (error) throw error;
            return true;
        } catch (error) {
            console.error('Error deleting user:', error);
            throw error;
        }
    }

    // Submissions Management
    async createSubmission(submissionData) {
        try {
            const { data, error } = await supabase
                .from('submission_details')
                .insert([{
                    ...submissionData,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                }])
                .select()
                .single();
            
            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error creating submission:', error);
            throw error;
        }
    }

    async getSubmissionsByUser(userId, filters = {}) {
        try {
            let query = supabase
                .from('submission_details')
                .select('*')
                .eq('user_id', userId)
                .order('created_at', { ascending: false });

            // Apply filters
            if (filters.status && filters.status !== 'all') {
                query = query.eq('status', filters.status);
            }

            if (filters.startDate) {
                query = query.gte('created_at', filters.startDate);
            }

            if (filters.endDate) {
                query = query.lte('created_at', filters.endDate);
            }

            const { data, error } = await query;
            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error getting user submissions:', error);
            throw error;
        }
    }

    async getAllSubmissions(filters = {}) {
        try {
            let query = supabase
                .from('submission_details')
                .select(`
                    *,
                    users!inner(username, company_name, email)
                `)
                .order('created_at', { ascending: false });

            // Apply filters
            if (filters.status && filters.status !== 'all') {
                query = query.eq('status', filters.status);
            }

            if (filters.priority) {
                query = query.eq('priority', filters.priority);
            }

            const { data, error } = await query;
            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error getting all submissions:', error);
            throw error;
        }
    }

    async getSubmissionById(submissionId) {
        try {
            const { data, error } = await supabase
                .from('submission_details')
                .select(`
                    *,
                    users!inner(username, company_name, email)
                `)
                .eq('id', submissionId)
                .single();
            
            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error getting submission:', error);
            throw error;
        }
    }

    async updateSubmissionStatus(submissionId, status, reviewData = {}) {
        try {
            const updateData = {
                status,
                updated_at: new Date().toISOString(),
                ...reviewData
            };

            const { data, error } = await supabase
                .from('submission_details')
                .update(updateData)
                .eq('id', submissionId)
                .select()
                .single();
            
            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error updating submission status:', error);
            throw error;
        }
    }

    // Compliance-specific submission method
    async createComplianceSubmission(submissionData) {
        try {
            console.log('🔍 Creating compliance submission with simplified structure...');
            console.log('🔍 Received user_id:', submissionData.user_id);
            
            // Verify user exists first
            const user = await this.getUserById(submissionData.user_id);
            if (!user) {
                console.log('❌ User not found, user_id:', submissionData.user_id);
                throw new Error(`User with ID ${submissionData.user_id} not found`);
            }
            console.log('✅ User verified:', user.username);
            
            // Create a simplified data structure that matches the actual table schema
            const complianceData = {
                user_id: submissionData.user_id,
                type: 'compliance_return',
                title: 'Quarterly Compliance Return',
                status: submissionData.status || 'pending',
                // Store the full form data in official_comments as text for now
                official_comments: JSON.stringify(submissionData.form_data || submissionData),
                submission_date: new Date().toISOString().split('T')[0], // Convert to date format
                created_at: submissionData.submitted_at || new Date().toISOString(),
                updated_at: new Date().toISOString()
            };

            console.log('📊 Simplified compliance data structure:', Object.keys(complianceData));

            // Use admin client to bypass RLS for submission creation
            const { data, error } = await supabaseAdmin
                .from('submission_details')
                .insert([complianceData])
                .select()
                .single();
            
            if (error) {
                console.error('❌ Supabase error details:', error);
                throw error;
            }
            
            console.log('✅ Compliance submission saved to database:', data.id);
            return data;
        } catch (error) {
            console.error('❌ Error creating compliance submission:', error);
            throw error;
        }
    }

    // Documents Management
    async createDocument(documentData) {
        try {
            const { data, error } = await supabase
                .from('documents')
                .insert([{
                    ...documentData,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                }])
                .select()
                .single();
            
            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error creating document:', error);
            throw error;
        }
    }

    async getDocumentsByUser(userId, filters = {}) {
        try {
            let query = supabase
                .from('documents')
                .select('*')
                .eq('user_id', userId)
                .order('created_at', { ascending: false });

            // Apply filters
            if (filters.category && filters.category !== 'all') {
                query = query.eq('category', filters.category);
            }

            const { data, error } = await query;
            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error getting user documents:', error);
            throw error;
        }
    }

    async deleteDocument(documentId, userId) {
        try {
            const { error } = await supabase
                .from('documents')
                .delete()
                .eq('id', documentId)
                .eq('user_id', userId);
            
            if (error) throw error;
            return true;
        } catch (error) {
            console.error('Error deleting document:', error);
            throw error;
        }
    }

    // Statistics
    async getDashboardStats(userId) {
        try {
            // Get submission counts using admin client to bypass RLS
            const { data: submissions, error: submissionsError } = await supabaseAdmin
                .from('submission_details')
                .select('status')
                .eq('user_id', userId);

            if (submissionsError) throw submissionsError;

            // Get document count using admin client
            const { count: documentsCount, error: documentsError } = await supabaseAdmin
                .from('documents')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', userId);

            if (documentsError) throw documentsError;

            // Process submission stats
            const stats = {
                totalSubmissions: submissions?.length || 0,
                pendingSubmissions: submissions?.filter(s => s.status === 'pending').length || 0,
                approvedSubmissions: submissions?.filter(s => s.status === 'approved').length || 0,
                rejectedSubmissions: submissions?.filter(s => s.status === 'rejected').length || 0,
                totalDocuments: documentsCount || 0
            };

            console.log('📊 Dashboard stats for user:', userId, stats);
            return stats;
        } catch (error) {
            console.error('Error getting dashboard stats:', error);
            // Return default stats if error occurs
            return {
                totalSubmissions: 0,
                pendingSubmissions: 0,
                approvedSubmissions: 0,
                rejectedSubmissions: 0,
                totalDocuments: 0
            };
        }
    }

    async getAdminStats() {
        try {
            // Get all submission counts using admin client
            const { data: allSubmissions, error: submissionsError } = await supabaseAdmin
                .from('submission_details')
                .select('status, priority');

            if (submissionsError) throw submissionsError;

            // Get user count using admin client
            const { count: userCount, error: usersError } = await supabaseAdmin
                .from('users')
                .select('*', { count: 'exact', head: true })
                .eq('role', 'user');

            if (usersError) throw usersError;

            const stats = {
                totalSubmissions: allSubmissions?.length || 0,
                pendingReview: allSubmissions?.filter(s => s.status === 'pending').length || 0,
                approved: allSubmissions?.filter(s => s.status === 'approved').length || 0,
                rejected: allSubmissions?.filter(s => s.status === 'rejected').length || 0,
                highPriority: allSubmissions?.filter(s => s.priority === 'high').length || 0,
                totalUsers: userCount || 0
            };

            return stats;
        } catch (error) {
            console.error('Error getting admin stats:', error);
            // Return default stats if error occurs
            return {
                totalSubmissions: 0,
                pendingReview: 0,
                approved: 0,
                rejected: 0,
                highPriority: 0,
                totalUsers: 0
            };
        }
    }

    async getAllUsers() {
        try {
            const { data, error } = await supabaseAdmin
                .from('users')
                .select('id, username, email, role, company_name, created_at')
                .order('created_at', { ascending: false });

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error getting all users:', error);
            throw error;
        }
    }

    async updateUser(userId, updates) {
        try {
            const { data, error } = await supabaseAdmin
                .from('users')
                .update({
                    ...updates,
                    updated_at: new Date().toISOString()
                })
                .eq('id', userId)
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error updating user:', error);
            throw error;
        }
    }

    async deleteUser(userId) {
        try {
            const { error } = await supabaseAdmin
                .from('users')
                .delete()
                .eq('id', userId);

            if (error) throw error;
            return true;
        } catch (error) {
            console.error('Error deleting user:', error);
            throw error;
        }
    }

    // Recent submissions for dashboard
    async getRecentSubmissions(userId, limit = 5) {
        try {
            // Use admin client to bypass RLS
            const { data, error } = await supabaseAdmin
                .from('submission_details')
                .select('*')
                .eq('user_id', userId)
                .order('created_at', { ascending: false })
                .limit(limit);

            if (error) throw error;
            console.log('📋 Recent submissions for user:', userId, data?.length || 0, 'items');
            return data || [];
        } catch (error) {
            console.error('Error getting recent submissions:', error);
            return [];
        }
    }
}

module.exports = new DatabaseService();
