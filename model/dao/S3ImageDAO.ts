import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { IImageDAO } from "./IImageDAO";
import { Buffer } from "buffer";

export class S3ImageDAO implements IImageDAO {
  private readonly bucketName = "tweeter-profile-images-konner";
  private readonly region = "us-west-2";

  private readonly s3 = new S3Client({ region: this.region });

  async uploadProfileImage(
    alias: string,
    base64Image: string,
    fileExtension: string
  ): Promise<string> {

    const imageBuffer = Buffer.from(base64Image, "base64");

    const cleanAlias = alias.replace("@", "");
    const key = `profile-images/${cleanAlias}-${Date.now()}.${fileExtension}`;

    const contentType = this.getContentType(fileExtension);

    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: key,
      Body: imageBuffer,
      ContentType: contentType,
      ACL: "public-read",
    });

    await this.s3.send(command);

    const url = `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${key}`;
    return url;
  }

  private getContentType(ext: string): string {
    const lower = ext.toLowerCase();
    if (lower === "png") return "image/png";
    if (lower === "jpg" || lower === "jpeg") return "image/jpeg";
    return "application/octet-stream";
  }
}
