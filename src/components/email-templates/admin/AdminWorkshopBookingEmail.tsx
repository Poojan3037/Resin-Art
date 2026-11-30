import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Heading,
  Hr,
  Link,
  Preview,
} from "@react-email/components";
import { body, container, goldBar, header, heading, detailsCard as card } from "../workshop/css";
import DetailRow from "../workshop/DetailRow";

type PropsType = {
  registrationId: string;
  workshopTitle: string;
  workshopDate: string;
  workshopTime: string;
  location: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  seats: number;
  subtotal: string;
  tax: string;
  total: string;
  adminUrl: string;
};

const AdminWorkshopBookingEmail = (p: PropsType) => (
  <Html lang="en">
    <Head />
    <Preview>{`New booking: ${p.customerName} booked ${p.seats} seat(s) for ${p.workshopTitle}`}</Preview>
    <Body style={body}>
      <Container style={container}>
        <Section style={goldBar} />
        <Section style={header}>
          <Heading style={heading}>New Workshop Booking</Heading>
        </Section>
        <Section style={{ ...card, margin: "0 40px 16px" }}>
          <DetailRow label="Workshop" value={p.workshopTitle} />
          <DetailRow label="Date" value={p.workshopDate} />
          <DetailRow label="Time" value={p.workshopTime} />
          <DetailRow label="Location" value={p.location} />
          <Hr />
          <DetailRow label="Name" value={p.customerName} />
          <DetailRow label="Email" value={p.customerEmail} />
          <DetailRow label="Phone" value={p.customerPhone} />
          <Hr />
          <DetailRow label="Seats" value={String(p.seats)} />
          <DetailRow label="Subtotal" value={p.subtotal} />
          <DetailRow label="Tax" value={p.tax} />
          <DetailRow label="Total" value={p.total} />
          <DetailRow label="Registration" value={p.registrationId} />
        </Section>
        <Section style={{ padding: "0 40px 32px", textAlign: "center" }}>
          <Link href={p.adminUrl}>View registrations in admin →</Link>
        </Section>
      </Container>
    </Body>
  </Html>
);

export default AdminWorkshopBookingEmail;
