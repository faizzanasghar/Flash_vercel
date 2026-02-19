import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    const templatesDir = path.join(process.cwd(), 'templates');

    // If no type is provided, list available templates
    if (!type) {
        try {
            const dirs = fs.readdirSync(templatesDir, { withFileTypes: true })
                .filter(dirent => dirent.isDirectory())
                .map(dirent => dirent.name);
            return NextResponse.json({ templates: dirs });
        } catch (error) {
            return NextResponse.json({ error: 'Failed to list templates' }, { status: 500 });
        }
    }

    // If type is provided, return the content of the template files
    try {
        const templatePath = path.join(templatesDir, type);

        // Check if directory exists
        if (!fs.existsSync(templatePath)) {
            return NextResponse.json({ error: 'Template not found' }, { status: 404 });
        }

        const files: Record<string, { code: string, active: boolean }> = {};
        const allowedFiles = ['index.html', 'styles.css', 'features.html', 'pricing.html', 'projects.html', 'contact.html', 'menu.html', 'post.html', 'about.html', 'services.html'];

        allowedFiles.forEach(file => {
            const filePath = path.join(templatePath, file);
            if (fs.existsSync(filePath)) {
                files[file] = {
                    code: fs.readFileSync(filePath, 'utf-8'),
                    active: file === 'index.html'
                };
            }
        });

        return NextResponse.json({ files });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to read template' }, { status: 500 });
    }
}
