import nodemailer from 'nodemailer'
import { createTransport } from 'nodemailer'

interface EmailOptions {
  to: string
  subject: string
  template: string
  data?: any
}

const transporter = nodemailer.createTransporter({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

const templates = {
  'email-verification': (data: any) => ({
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1>Welcome to CodeCollab!</h1>
        <p>Hi ${data.name},</p>
        <p>Thank you for registering with CodeCollab. Please click the link below to verify your email address:</p>
        <a href="${process.env.FRONTEND_URL}/verify-email?token=${data.verificationToken}" 
           style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
          Verify Email
        </a>
        <p>If the button doesn't work, copy and paste this link into your browser:</p>
        <p>${process.env.FRONTEND_URL}/verify-email?token=${data.verificationToken}</p>
        <p>This link will expire in 24 hours.</p>
        <p>Best regards,<br>The CodeCollab Team</p>
      </div>
    `,
    text: `
      Welcome to CodeCollab!
      
      Hi ${data.name},
      
      Thank you for registering with CodeCollab. Please visit the following link to verify your email address:
      ${process.env.FRONTEND_URL}/verify-email?token=${data.verificationToken}
      
      This link will expire in 24 hours.
      
      Best regards,
      The CodeCollab Team
    `,
  }),
  'password-reset': (data: any) => ({
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1>Password Reset Request</h1>
        <p>Hi ${data.name},</p>
        <p>You requested a password reset for your CodeCollab account. Click the link below to reset your password:</p>
        <a href="${process.env.FRONTEND_URL}/reset-password?token=${data.resetToken}" 
           style="background-color: #dc3545; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
          Reset Password
        </a>
        <p>If the button doesn't work, copy and paste this link into your browser:</p>
        <p>${process.env.FRONTEND_URL}/reset-password?token=${data.resetToken}</p>
        <p>This link will expire in 1 hour.</p>
        <p>If you didn't request this password reset, please ignore this email.</p>
        <p>Best regards,<br>The CodeCollab Team</p>
      </div>
    `,
    text: `
      Password Reset Request
      
      Hi ${data.name},
      
      You requested a password reset for your CodeCollab account. Visit the following link to reset your password:
      ${process.env.FRONTEND_URL}/reset-password?token=${data.resetToken}
      
      This link will expire in 1 hour.
      
      If you didn't request this password reset, please ignore this email.
      
      Best regards,
      The CodeCollab Team
    `,
  }),
  'project-invitation': (data: any) => ({
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1>Project Invitation</h1>
        <p>Hi ${data.name},</p>
        <p>${data.inviterName} has invited you to join the project "${data.projectName}" on CodeCollab.</p>
        <a href="${process.env.FRONTEND_URL}/projects/invitations/${data.token}" 
           style="background-color: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
          Accept Invitation
        </a>
        <p>If the button doesn't work, copy and paste this link into your browser:</p>
        <p>${process.env.FRONTEND_URL}/projects/invitations/${data.token}</p>
        <p>This invitation will expire in 7 days.</p>
        <p>Best regards,<br>The CodeCollab Team</p>
      </div>
    `,
    text: `
      Project Invitation
      
      Hi ${data.name},
      
      ${data.inviterName} has invited you to join the project "${data.projectName}" on CodeCollab.
      
      Visit the following link to accept the invitation:
      ${process.env.FRONTEND_URL}/projects/invitations/${data.token}
      
      This invitation will expire in 7 days.
      
      Best regards,
      The CodeCollab Team
    `,
  }),
}

export const sendEmail = async (options: EmailOptions): Promise<void> => {
  try {
    const template = templates[options.template as keyof typeof templates]
    if (!template) {
      throw new Error(`Email template '${options.template}' not found`)
    }

    const content = template(options.data || {})

    await transporter.sendMail({
      from: `"CodeCollab" <${process.env.SMTP_USER}>`,
      to: options.to,
      subject: options.subject,
      html: content.html,
      text: content.text,
    })
  } catch (error) {
    console.error('Email sending failed:', error)
    throw error
  }
}

export const sendBulkEmail = async (emails: EmailOptions[]): Promise<void> => {
  try {
    await Promise.all(emails.map(email => sendEmail(email)))
  } catch (error) {
    console.error('Bulk email sending failed:', error)
    throw error
  }
}

