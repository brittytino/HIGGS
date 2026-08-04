import { IsString, IsBoolean, IsOptional, IsArray, IsDateString, MinLength } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";

export class CreateExperienceDto {
  @ApiProperty({ example: "Software Engineer Intern" })
  @IsString()
  @MinLength(1)
  role: string;

  @ApiProperty({ example: "Acme Corp" })
  @IsString()
  @MinLength(1)
  company: string;

  @ApiProperty({ example: "2023-06-01" })
  @IsDateString()
  startDate: string;

  @ApiPropertyOptional({ example: "2023-12-01" })
  @IsDateString()
  @IsOptional()
  endDate?: string;

  @ApiPropertyOptional({ default: false })
  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => value ?? false)
  isCurrent?: boolean;

  @ApiPropertyOptional({ example: "Built a real-time dashboard using React and WebSockets." })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: ["React", "Node.js", "TypeScript"] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  skills?: string[];
}
