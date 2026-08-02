import { IsEnum, IsOptional, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class CreateEvidenceDto {
  @ApiProperty({ enum: ["CLOUDINARY_FILE", "GITHUB", "PROJECT_DOC", "CERTIFICATION", "EXPERIENCE"] })
  @IsEnum(["CLOUDINARY_FILE", "GITHUB", "PROJECT_DOC", "CERTIFICATION", "EXPERIENCE"])
  sourceType: "CLOUDINARY_FILE" | "GITHUB" | "PROJECT_DOC" | "CERTIFICATION" | "EXPERIENCE";

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  cloudinaryId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  metadata?: Record<string, unknown>;
}
