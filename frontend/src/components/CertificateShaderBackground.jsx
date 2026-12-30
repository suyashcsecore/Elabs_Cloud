import ShaderCanvas from './ShaderCanvas';
import fragmentSource from './certificate-clouds.glsl?raw';

export default function CertificateShaderBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,#381f10,#070403_75%)]">
      <ShaderCanvas fragmentSource={fragmentSource} className="sticky top-0 block h-svh w-full" />
    </div>
  );
}
