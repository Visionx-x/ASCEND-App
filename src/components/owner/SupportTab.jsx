import { OwnerChats, useSupport } from '../Chat.jsx';

export default function SupportTab({ notify }) {
  const [rows, reload] = useSupport(false);
  return <OwnerChats rows={rows} reload={reload} notify={notify} />;
}
