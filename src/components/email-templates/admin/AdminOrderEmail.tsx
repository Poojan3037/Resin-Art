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
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  address: string;
  items: { title: string; artist: string; quantity: number; lineTotal: string }[];
  subtotal: string;
  shipping: string;
  tax: string;
  total: string;
  adminUrl: string;
};

const AdminOrderEmail = (p: PropsType) => (
  <Html lang="en">
    <Head />
    <Preview>{`New order ${p.orderNumber} from ${p.customerName} — ${p.total}`}</Preview>
    <Body style={body}>
      <Container style={container}>
        <Section style={goldBar} />
        <Section style={header}>
          <Heading style={heading}>New Order {p.orderNumber}</Heading>
        </Section>
        <Section style={{ ...card, margin: "0 40px 16px" }}>
          <DetailRow label="Customer" value={p.customerName} />
          <DetailRow label="Email" value={p.customerEmail} />
          <DetailRow label="Ship to" value={p.address} />
          <Hr />
          {p.items.map((item, i) => (
            <DetailRow
              key={i}
              label={`${item.quantity} × ${item.title} (${item.artist})`}
              value={item.lineTotal}
            />
          ))}
          <Hr />
          <DetailRow label="Subtotal" value={p.subtotal} />
          <DetailRow label="Shipping" value={p.shipping} />
          <DetailRow label="Tax" value={p.tax} />
          <DetailRow label="Total" value={p.total} />
        </Section>
        <Section style={{ padding: "0 40px 32px", textAlign: "center" }}>
          <Link href={p.adminUrl}>View orders in admin →</Link>
        </Section>
      </Container>
    </Body>
  </Html>
);

export default AdminOrderEmail;
