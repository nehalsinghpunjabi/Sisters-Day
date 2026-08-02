import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

/** Home-screen icon for iOS, which won't take the SVG favicon. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#09090B',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'flex-start',
            width: 78,
            height: 116,
            paddingTop: 20,
            gap: 9,
            background: '#F2EDE4',
            // The torn lower edge of a receipt.
            clipPath:
              'polygon(0 0, 100% 0, 100% 100%, 83% 92%, 66% 100%, 50% 92%, 34% 100%, 17% 92%, 0 100%)',
          }}
        >
          <div style={{ width: 44, height: 7, background: '#09090B' }} />
          <div style={{ width: 44, height: 7, background: '#09090B' }} />
          <div style={{ width: 28, height: 7, background: '#09090B' }} />
          <div
            style={{
              marginTop: 6,
              width: 18,
              height: 18,
              borderRadius: 9,
              background: '#E6C78B',
            }}
          />
        </div>
      </div>
    ),
    size
  );
}
