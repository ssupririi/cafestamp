import SharePolaroidCanvas from './SharePolaroidCanvas';

export default function SharePolaroidCard(props) {
  if (!props.entry) return null;
  return <SharePolaroidCanvas {...props} />;
}