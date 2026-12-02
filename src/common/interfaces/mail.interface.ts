export interface MailInterface {
  to: string;
  from: string;
  subject: string;
  template?: string;
  context: any;
}
