import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req,
} from '@nestjs/common';
import { CardsService } from '../services/cards.service';
import { CreateCardDto } from '../dtos/create-card.dto';
import { UpdateCardDto } from '../dtos/update-card.dto';
import { Roles } from 'src/modules/auth/decorators/roles.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt.guard';
import { CustomerGuard } from 'src/modules/auth/guards/customer.guard';
import { AdminGuard } from 'src/modules/auth/guards/admin.guard';
import { SupportGuard } from 'src/modules/auth/guards/support.guard';
import { Card } from '@prisma/client';

@Controller('cards')
export class CardsController {
  constructor(private readonly cardsService: CardsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles('customer')
  @UseGuards(JwtAuthGuard, CustomerGuard)
  async create(
    @Body() createCardDto: CreateCardDto,
    @Req() req: any,
  ): Promise<Card> {
    return this.cardsService.create(createCardDto, req.user.id);
  }
  @Get('me')
  @HttpCode(HttpStatus.OK)
  @Roles('customer')
  @UseGuards(JwtAuthGuard, CustomerGuard)
  async findByCustomerId(@Req() req: any): Promise<Card[]> {
    return this.cardsService.findByCustomerId(req.user.id);
  }
  @Get()
  @HttpCode(HttpStatus.OK)
  @Roles('admin')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async findAll(): Promise<Card[]> {
    return this.cardsService.findAll();
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @Roles('admin')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async findOne(@Param('id') id: string): Promise<Card> {
    return this.cardsService.findOne(id);
  }

  @Get('account/:accountId')
  @HttpCode(HttpStatus.OK)
  @Roles('customer')
  @UseGuards(JwtAuthGuard, CustomerGuard)
  async findByAccountId(
    @Param('accountId') accountId: string,
  ): Promise<Card[]> {
    return this.cardsService.findByAccountId(accountId);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @Roles('customer')
  @UseGuards(JwtAuthGuard, CustomerGuard)
  async update(
    @Param('id') id: string,
    @Body() updateCardDto: UpdateCardDto,
  ): Promise<Card> {
    return this.cardsService.update(id, updateCardDto);
  }

  @Delete(':id')
  @Roles('customer', 'admin', 'support')
  @UseGuards(JwtAuthGuard, CustomerGuard, AdminGuard, SupportGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<boolean> {
    return this.cardsService.remove(id);
  }
}
