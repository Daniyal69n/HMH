export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Upload register tutorial video (or poster image) to Cloudinary.
 * Accepts multipart form-data with field "file".
 * Optional field "type": "video" | "image" (default video).
 */
export async function POST(request) {
  try {
    const form = await request.formData();
    const file = form.get('file');
    const type = String(form.get('type') || 'video').toLowerCase();

    if (!file || typeof file === 'string') {
      return Response.json({ message: 'File is required' }, { status: 400 });
    }

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || process.env.CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      return Response.json({ message: 'Cloudinary not configured' }, { status: 500 });
    }

    const resourceType = type === 'image' ? 'image' : 'video';
    const folder = type === 'image' ? 'tutorial-posters' : 'tutorial-videos';

    const uploadForm = new FormData();
    uploadForm.append('file', file);
    uploadForm.append('upload_preset', uploadPreset);
    uploadForm.append('folder', folder);

    const uploadRes = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
      {
        method: 'POST',
        body: uploadForm
      }
    );

    const data = await uploadRes.json().catch(() => ({}));
    if (!uploadRes.ok || !data.secure_url) {
      console.error('Tutorial upload failed:', data);
      return Response.json(
        { message: data.error?.message || 'Upload failed' },
        { status: 500 }
      );
    }

    return Response.json({
      success: true,
      url: data.secure_url,
      resourceType
    });
  } catch (error) {
    console.error('Tutorial video upload error:', error);
    return Response.json({ message: 'Failed to upload file' }, { status: 500 });
  }
}
